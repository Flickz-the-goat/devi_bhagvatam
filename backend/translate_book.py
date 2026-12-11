import argparse
import hashlib
import os
import re
import sys
import time
import unicodedata
from pathlib import Path

import httpx
from ollama import Client, ResponseError

from database import get_db


# =========================================================
# CONFIG
# =========================================================

MODEL = "translategemma"

# Skip translations that already exist by default?
SKIP_EXISTING = False


# =========================================================
# TRANSLATION PROMPT
# =========================================================

TRANSLATION_PROMPT = """Translate the Sanskrit verse below into natural, complete
English. Preserve the meaning of the whole verse. Return only the English
translation, without headings, glosses, or commentary."""

DEFINITIONS_PROMPT = """Use the English translation as context to explain the
Sanskrit words and expressions that help the reader understand this verse.
Use one line per item: '- Sanskrit = English meaning'. Write Sanskrit in
Devanagari and keep the items in verse order where practical. You
may group words that are best understood together and omit repeated entries.
Return only the definitions, without a heading or a second verse translation."""

OLLAMA_CLIENT = Client(timeout=300.0)
CONTEXT_TOKENS = 4096
RECYCLE_INTERVAL = 25
DEFINITION_LINE = re.compile(r"-[ \t]+[^=\n]*[\u0900-\u097f][^=\n]*=[ \t]*[^\s=].*")


class OllamaUnavailable(RuntimeError):
    """Ollama could not complete a request after retries."""


def request_ollama(model, prompt, parse, max_attempts, token_limit, keep_alive):
    for attempt in range(max_attempts):
        try:
            response = OLLAMA_CLIENT.chat(
                model=model,
                messages=[{"role": "user", "content": prompt}],
                stream=False,
                think=False,
                keep_alive=keep_alive,
                options={
                    "temperature": 0,
                    "num_ctx": CONTEXT_TOKENS,
                    "num_predict": token_limit,
                },
            )
        except (ConnectionError, httpx.RequestError, ResponseError) as error:
            if (
                isinstance(error, ResponseError)
                and 400 <= error.status_code < 500
                and error.status_code != 429
            ):
                raise OllamaUnavailable(str(error)) from error
            if attempt + 1 == max_attempts:
                raise OllamaUnavailable(str(error)) from error
            time.sleep(2 ** (attempt + 1))
            continue

        content = unicodedata.normalize("NFC", response.message.content or "").strip()
        if response.done_reason != "length" and (parsed := parse(content)):
            return parsed
        prompt += "\nFollow the requested output format exactly and keep the answer concise."

    raise ValueError(f"Invalid Ollama response after {max_attempts} attempts")


def valid_verse_translation(content: str) -> str | None:
    if re.search(r"[A-Za-z]", content) and not re.search(
        r"(?im)^\s*(?:SENTENCE TRANSLATION|WORDS|COMBINED WORDS):|\x60\x60\x60", content
    ):
        return content
    return None


def parse_definitions(content: str) -> str | None:
    lines = [line.strip() for line in content.splitlines() if line.strip()]
    if lines and all(DEFINITION_LINE.fullmatch(line) for line in lines):
        return "\n".join(lines)
    return None


def translate_verse(
    sanskrit: str, model: str = MODEL, max_attempts: int = 3, *, recycle: bool = False
) -> str:
    """Translate the verse first and use that translation to ground its definitions."""
    translation = request_ollama(
        model, f"{TRANSLATION_PROMPT}\n\n{sanskrit}", valid_verse_translation,
        max_attempts, 512, "30s",
    )
    definitions = request_ollama(
        model,
        f"{DEFINITIONS_PROMPT}\n\nSanskrit verse:\n{sanskrit}\n\n"
        f"English translation:\n{translation}",
        parse_definitions, max_attempts, 1536, 0 if recycle else "30s",
    )
    return f"SENTENCE TRANSLATION:\n{translation}\n\nWORDS:\n{definitions}"


def progress_path(conn, book_id: int, model: str, skip_existing: bool) -> Path:
    dsn = conn.get_dsn_parameters()
    identity = (dsn.get("host"), dsn.get("port"), dsn.get("dbname"), book_id, model, skip_existing)
    key = hashlib.sha256(repr(identity).encode()).hexdigest()
    state_home = Path(os.environ.get("XDG_STATE_HOME") or Path.home() / ".local" / "state")
    directory = state_home / "devi_bhagvatam" / "translations"
    directory.mkdir(parents=True, exist_ok=True)
    return directory / f"{key}.log"


# =========================================================
# DATABASE - AVAILABLE BOOKS
# =========================================================

def get_books(cursor) -> list[tuple]:
    """
    Retrieve all books from the database.
    """

    cursor.execute(
        """
        SELECT id, name
        FROM books
        ORDER BY id;
        """
    )

    return cursor.fetchall()


# =========================================================
# CLI - SELECT BOOK
# =========================================================

def select_book(cursor) -> tuple[int, str]:

    books = get_books(cursor)

    if not books:
        raise RuntimeError(
            "No books found in the database."
        )

    print("\n" + "=" * 60)
    print("AVAILABLE BOOKS")
    print("=" * 60)

    for index, (book_id, name) in enumerate(
        books,
        start=1
    ):
        print(
            f"{index}. {name} (ID: {book_id})"
        )

    while True:

        selection = input(
            "\nSelect a book (number, or q to quit): "
        ).strip()

        if selection.lower() == "q":
            sys.exit(0)

        if not selection.isdigit():
            print("Enter a valid number.")
            continue

        index = int(selection) - 1

        if 0 <= index < len(books):
            return books[index]

        print("Invalid selection.")


# =========================================================
# DATABASE - GET PAGES
# =========================================================

def get_pages(
    cursor,
    book_id: int
) -> list[tuple]:
    """
    Retrieve all pages belonging to a book.
    """

    cursor.execute(
        """
        SELECT id, page_number
        FROM pages
        WHERE book_id = %s
        ORDER BY page_number;
        """,
        (book_id,)
    )

    return cursor.fetchall()


# =========================================================
# DATABASE - GET RAW TEXT
# =========================================================

def get_page_text(
    cursor,
    page_id: int
) -> list[tuple]:
    """
    Retrieve Sanskrit verses from a page.

    Titles and speakers are excluded.
    """

    cursor.execute(
        """
        SELECT id, text
        FROM raw_text
        WHERE page_id = %s
          AND type = 'text'
        ORDER BY id;
        """,
        (page_id,)
    )

    return cursor.fetchall()


# =========================================================
# DATABASE - GET EXISTING TRANSLATION
# =========================================================

def get_existing_translation(
    cursor,
    text_id: int
) -> tuple | None:

    cursor.execute(
        """
        SELECT id, translation
        FROM translations
        WHERE text_id = %s
        ORDER BY id
        LIMIT 1;
        """,
        (text_id,)
    )

    return cursor.fetchone()


# =========================================================
# DATABASE - INSERT / UPDATE TRANSLATION
# =========================================================

def save_translation(
    cursor,
    text_id: int,
    translation: str
) -> str:
    """
    Insert a translation if none exists.

    Otherwise update the existing translation.

    Returns:
        "created" or "updated"
    """

    existing = get_existing_translation(
        cursor,
        text_id
    )

    if existing is None:

        cursor.execute(
            """
            INSERT INTO translations (
                text_id,
                translation
            )
            VALUES (%s, %s);
            """,
            (
                text_id,
                translation
            )
        )

        return "created"

    translation_id = existing[0]

    cursor.execute(
        """
        UPDATE translations
        SET translation = %s
        WHERE id = %s;
        """,
        (
            translation,
            translation_id
        )
    )

    return "updated"


# =========================================================
# PROCESS BOOK
# =========================================================

def process_book(
    conn,
    book_id: int,
    book_name: str,
    model: str,
    skip_existing: bool
) -> None:

    checkpoint = progress_path(conn, book_id, model, skip_existing)
    completed = set()
    if checkpoint.exists():
        # A crash during append can leave an unterminated record.
        with checkpoint.open("rb+") as journal:
            for record in journal:
                if not record.endswith(b"\n"):
                    journal.truncate(journal.tell() - len(record))
                    break
                completed.add(int(record))
        if completed:
            print(f"Resuming with {len(completed)} completed verses.")

    cursor = conn.cursor()

    created = 0
    updated = 0
    skipped = 0
    failed = 0

    try:

        pages = get_pages(
            cursor,
            book_id
        )

        if not pages:
            print("No pages found for this book.")
            return

        print("\n" + "=" * 60)
        print(f"BOOK: {book_name}")
        print(f"MODEL: {model}")
        print(f"PAGES: {len(pages)}")
        print("=" * 60)

        for page_index, (page_id, page_number) in enumerate(
            pages,
            start=1
        ):

            verses = get_page_text(
                cursor,
                page_id
            )

            print(
                f"\nPAGE {page_number} "
                f"({page_index}/{len(pages)})"
            )

            print(
                f"Verses: {len(verses)}"
            )

            for verse_index, (text_id, sanskrit) in enumerate(
                verses,
                start=1
            ):

                print("\n" + "-" * 60)

                print(
                    f"Verse {verse_index}/{len(verses)} "
                    f"| Text ID: {text_id}"
                )

                print("-" * 60)

                print(sanskrit)

                try:

                    existing = get_existing_translation(
                        cursor,
                        text_id
                    )

                    if existing is not None and (skip_existing or text_id in completed):

                        print("Skipping existing translation.")

                        skipped += 1
                        continue

                    # -----------------------------
                    # Translate using Ollama
                    # -----------------------------

                    translation = translate_verse(
                        sanskrit,
                        model,
                        recycle=(created + updated + 1) % RECYCLE_INTERVAL == 0,
                    )

                    print("\nTRANSLATION:\n")
                    print(translation)

                    # -----------------------------
                    # Save to database
                    # -----------------------------

                    action = save_translation(
                        cursor,
                        text_id,
                        translation
                    )

                    # Commit after each successful verse
                    conn.commit()
                    with checkpoint.open("ab") as journal:
                        journal.write(f"{text_id}\n".encode())
                        journal.flush()
                        os.fsync(journal.fileno())

                    if action == "created":
                        created += 1
                    else:
                        updated += 1

                    print(
                        f"\nTranslation {action} successfully."
                    )

                except KeyboardInterrupt:

                    conn.rollback()

                    print(
                        "\nTranslation interrupted by user."
                    )

                    return

                except OllamaUnavailable as error:

                    conn.rollback()
                    failed += 1
                    print(f"\nOllama stopped at text ID {text_id}: {error}")
                    print("Rerun the same command and select this book to resume.")
                    return

                except Exception as error:

                    conn.rollback()

                    failed += 1

                    print(
                        f"\nFailed to translate "
                        f"text ID {text_id}: {error}"
                    )

                    continue

        if failed == 0:
            checkpoint.unlink(missing_ok=True)

    finally:

        cursor.close()

        print("\n" + "=" * 60)
        print("TRANSLATION SUMMARY")
        print("=" * 60)

        print(f"Book: {book_name}")
        print(f"Created: {created}")
        print(f"Updated: {updated}")
        print(f"Skipped: {skipped}")
        print(f"Failed: {failed}")


# =========================================================
# CLI ARGUMENTS
# =========================================================

def parse_args():

    parser = argparse.ArgumentParser(
        description=(
            "Translate Sanskrit verses using "
            "a locally installed Ollama model."
        )
    )

    parser.add_argument(
        "--model",
        default=MODEL,
        help="Ollama model name"
    )

    parser.add_argument(
        "--skip-existing",
        action="store_true",
        default=SKIP_EXISTING,
        help="Skip verses with existing translations"
    )

    return parser.parse_args()


# =========================================================
# MAIN
# =========================================================

def main():

    args = parse_args()

    conn = get_db()

    try:

        cursor = conn.cursor()

        try:

            book_id, book_name = select_book(
                cursor
            )

        finally:

            cursor.close()

        process_book(
            conn=conn,
            book_id=book_id,
            book_name=book_name,
            model=args.model,
            skip_existing=args.skip_existing
        )

    finally:

        conn.close()


if __name__ == "__main__":
    main()
