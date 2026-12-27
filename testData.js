
const testData =/** @satisfies {RawServerData} */({
  // @ts-ignore
  "note": "testing",
  "miscConfigKeys": [],
  "miscConfigValues": [],
  "people": [
    {"name": "Martina Gallagher", "email": "jarom.wright@missionary.org"},
    {"name": "Abby Carson", "email": "jaromrightdragon@gmail.com"},
    {"name": "Vilma Rychlik", "email": "jaromrightdragon+test@gmail.com"}
  ],
  "pickups": [
    {"name": "Common Market 85", "address": "5728 Buckeystown Pike B1, Frederick, MD 21704", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Common Market 7th", "address": "927 West 7th Street, Frederick, MD 21701 ", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Roots Market Olney", "address": "16800 Georgia Ave Service Rd, Olney, MD 20832", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Farmers Market, Frederick City Market", "address": "622 N Market St, Frederick, MD 21701", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Maspanadas", "address": "601 Dover Rd Ste. 1-5, Rockville, MD 20850", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "House in the Woods Farm", "address": "2225 Park Mills Rd, Adamstown, MD 21710", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "St. James Thrift Shop", "address": "234 S Main St, Mt Airy, MD 21771", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Clothing & Household Items - Private donation", "address": "(field to enter address)", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Food - Private donation", "address": "(field to enter address)", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "a", "address": "adda", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "b", "address": "addb", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "c", "address": "addc", "notes": "", "days": [true,true,true,true,true,true,true]}
  ],
  "deliveries": [
    {"name": "Families in Need", "address": "", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Beyond Shelter ", "address": "7516 Hayward Rd., Frederick, MD", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Frederick Community Fridge", "address": "15 W. Church St., Frederick", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Judy Center Butterfly Ridge", "address": "601 Contender Way, Frederick, MD 21703", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Judy Center Hillcrest", "address": "1285 Hillcrest Dr, Frederick, MD 21703", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Judy Center Waverly", "address": "201 Waverley Dr, Frederick, MD 21702", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Judy Center Lincoln", "address": "200 Madison St, Frederick, MD 21701", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Fort Detrick", "address": "1727 Nickel Pl, Unit B, Frederick, MD", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Shepherdstown Community", "address": "6937 Scrabble Road, Shepherdstown, WV 25443", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Xceptional Opportunites", "address": "23020 Howard Chapel Road", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "UMC Montgeomery Village", "address": "20301 Pleasant Ridge Drive, Gaithersburg, MD 20886", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Crossroads Freedom Center", "address": "4730 Ijamsville Rd, Ijamsville, MD 21754", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "Middletown Valley Foodbank (MVFB)", "address": "101 W Green St, Middletown, MD 21769 ", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "1", "address": "add1", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "2", "address": "add2", "notes": "", "days": [true,true,true,true,true,true,true]},
    {"name": "3", "address": "add3", "notes": "", "days": [true,true,true,true,true,true,true]}
  ],
  "recentAssignments": [
    {"assignment":{"name": "Martina Gallagher", "pickups": ["a", "b"], "deliveries": ["1", "2"]}, "date": "2026-12-13T05:00:00.000Z", "assignmentID": "SUN-001"},
    {"assignment":{"name": "Abby Carson", "pickups": ["b", "c"], "deliveries": ["2", "3"]}, "date": "2026-12-14T05:00:00.000Z", "assignmentID": "MON-001"},
    {"assignment":{"name": "Vilma Rychlik", "pickups": ["a", "c"], "deliveries": ["1", "3"]}, "date": "2026-12-15T05:00:00.000Z", "assignmentID": "TUE-001"},
    {"assignment":{"name": "Martina Gallagher", "pickups": ["Common Market 85"], "deliveries": ["Families in Need"]}, "date": "2026-12-16T05:00:00.000Z", "assignmentID": "WED-001"},
    {"assignment":{"name": "Abby Carson", "pickups": ["Roots Market Olney"], "deliveries": ["Beyond Shelter "]}, "date": "2026-12-17T05:00:00.000Z", "assignmentID": "THU-001"},
    {"assignment":{"name": "Martina Gallagher", "pickups": ["a", "b", "c"], "deliveries": ["1", "2", "3"]}, "date": "2026-12-18T05:00:00.000Z", "assignmentID": "FRI-001"},
    {"assignment":{"name": "Vilma Rychlik", "pickups": ["Common Market 7th"], "deliveries": ["Frederick Community Fridge"]}, "date": "2026-12-19T05:00:00.000Z", "assignmentID": "SAT-001"}
  ],
  "currentAssignments": [
    {"assignments": [], "dayName": "Sunday", "dayNum": 0},
    {"assignments": [], "dayName": "Monday", "dayNum": 1},
    {"assignments": [], "dayName": "Tuesday", "dayNum": 2},
    {"assignments": [], "dayName": "Wednesday", "dayNum": 3},
    {"assignments": [], "dayName": "Thursday", "dayNum": 4},
    {"assignments": [{"assignment":{"name": "Martina Gallagher", "pickups": ["a", "b", "c"], "deliveries": ["1", "2", "3"]}, "dayName": "Friday", "dayNum": 5}], "dayName": "Friday", "dayNum": 5},
    {"assignments": [], "dayName": "Saturday", "dayNum": 6}
  ]
});