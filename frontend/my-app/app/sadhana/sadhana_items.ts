interface Steps {
  name: string,
  action: string, 
  count: number | null,
  timers: number | null,
}
interface SadhanaItemsDetailsItem {
  id: string, 
  name: string, 
  desc: string,
  steps: Steps[],
}
export const sadhana_items = ["ganesh_tapasya", "panchabuta_kriya"]
export const sadhana_items_details: Record<string, SadhanaItemsDetailsItem> = {
  panchabuta_kriya: {
    id: "panchabuta_kriya",
    name: "Panchabuta Kriya",
    desc: "Align the pachabutas in the body, Total 20 mins",
    steps: [
      {
        name: "Padmasana (Earth) I",
        action: "Put both feet on thighs, Hands grab opposite leg toe",
        count: null,
        timers: 2
      },
      {
        name: "Padmasana (Earth) II",
        action: "Switch feet",
        count: null,
        timers: 2
      },
      {
        name: "Swastikasana (Water) I",
        action: "One feet pinkie in between thigh, and other feet toe same, Right hand on top of left hand",
        count: null,
        timers: 2
      },
      {
        name: "Swastikasana (Water) II",
        action: "Switch feet",
        count: null,
        timers: 2
      },
      {
        name: "Bhadrasana (Fire)",
        action: "Go on your toes, and touch heels to muladhara, three fingers of hand on respective foot",
        count: null,
        timers: 4
      },
      {
        name: "Vajrasana (Wind)",
        action: "Sit in muslim pray position, hands wrapped around each other and in between thighs",
        count: null,
        timers: 4
      },
      {
        name: "Akashasana (Akasha) I",
        action: "one left on top of thigh other bottom, hands palm up on thigh",
        count: null,
        timers: 2
      },
      {
        name: "Akashasana (Akasha) II",
        action: "Switch feet",
        count: null,
        timers: 2
      },
      {
        name: "Agni Sara I",
        action: "exhale fully, then move stomach in and out",
        count: 20, 
        timers: null,
      },
      {
        name: "Agni Sara II",
        action: "exhale fully, then move stomach in and out",
        count: 20, 
        timers: null,
      }

    ]
  },
  ganesh_tapasya: {
    id: "ganesh_tapasya",
    name: "Ganesh Tapasya",
    desc: "Vignaharta Tapasya, Face West while sitting", 
    steps: [
      {
        name: "Shower",
        action: "Take a bath",
        count: null,
        timers: null,
      },
      {
        name: "Guru mantra",
        action: "Om Bhrama Shree Guru Pashupati Baba Namah",
        count: 3, 
        timers: null, 
      },
      {
        name: "Stillness Dhyan",
        action: "Stay still",
        count: null,
        timers: 5
      }, 
      {
        name: "Pranayama",
        action: "Do the pranayama, left Om Hreem Ureem, right Om Am Heem",
        count: 5, 
        timers: null,
      },
      {
        name: "Mantra Jaap",
        action: "Chant the secret mantra",
        count: 5000, 
        timers: 45
      }, 
      {
        name: "Pardakshina, and Squats",
        action: "On ganesh ji murti",
        count: 10,
        timers: null,
      }
    ]
  }
}
