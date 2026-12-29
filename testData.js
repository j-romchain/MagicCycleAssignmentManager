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
    {"name": "Common Market 85", "address": "5728 Buckeystown Pike B1, Frederick, MD 21704", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Common Market 7th", "address": "927 West 7th Street, Frederick, MD 21701 ", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Roots Market Olney", "address": "16800 Georgia Ave Service Rd, Olney, MD 20832", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Farmers Market, Frederick City Market", "address": "622 N Market St, Frederick, MD 21701", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Maspanadas", "address": "601 Dover Rd Ste. 1-5, Rockville, MD 20850", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "House in the Woods Farm", "address": "2225 Park Mills Rd, Adamstown, MD 21710", "notes": "", "assignees": ["","Martina Gallagher","","","","",""]},
    {"name": "St. James Thrift Shop", "address": "234 S Main St, Mt Airy, MD 21771", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Clothing & Household Items - Private donation", "address": "(field to enter address)", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Food - Private donation", "address": "(field to enter address)", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "a", "address": "adda", "notes": "", "assignees": ["Martina Gallagher","","","","","Martina Gallagher",""]},
    {"name": "b", "address": "addb", "notes": "", "assignees": ["Martina Gallagher","","","","","Martina Gallagher",""]},
    {"name": "c", "address": "addc", "notes": "", "assignees": ["","","","","","Martina Gallagher",""]}
  ],
  "deliveries": [
    {"name": "Families in Need", "address": "", "notes": "", "assignees": ["","Martina Gallagher","","","","",""]},
    {"name": "Beyond Shelter ", "address": "7516 Hayward Rd., Frederick, MD", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Frederick Community Fridge", "address": "15 W. Church St., Frederick", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Judy Center Butterfly Ridge", "address": "601 Contender Way, Frederick, MD 21703", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Judy Center Hillcrest", "address": "1285 Hillcrest Dr, Frederick, MD 21703", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Judy Center Waverly", "address": "201 Waverly Dr, Frederick, MD 21702", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Judy Center Lincoln", "address": "200 Madison St, Frederick, MD 21701", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Fort Detrick", "address": "1727 Nickel Pl, Unit B, Frederick, MD", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Shepherdstown Community", "address": "6937 Scrabble Road, Shepherdstown, WV 25443", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Xceptional Opportunites", "address": "23020 Howard Chapel Road", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "UMC Montgeomery Village", "address": "20301 Pleasant Ridge Drive, Gaithersburg, MD 20886", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Crossroads Freedom Center", "address": "4730 Ijamsville Rd, Ijamsville, MD 21754", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "Middletown Valley Foodbank (MVFB)", "address": "101 W Green St, Middletown, MD 21769 ", "notes": "", "assignees": ["","","","","","",""]},
    {"name": "1", "address": "add1", "notes": "", "assignees": ["Martina Gallagher","","","","","Martina Gallagher",""]},
    {"name": "2", "address": "add2", "notes": "", "assignees": ["Martina Gallagher","","","","","Martina Gallagher",""]},
    {"name": "3", "address": "add3", "notes": "", "assignees": ["","","","","","Martina Gallagher",""]}
  ],
  "recentAssignments": [
    {"pickupAssignments": [["a","Martina Gallagher"],["b","Martina Gallagher"]], "deliveryAssignments": [["1","Martina Gallagher"],["2","Martina Gallagher"]], "date": "2026-12-13T05:00:00.000Z"},
    {"pickupAssignments": [["b","Abby Carson"],["c","Abby Carson"]], "deliveryAssignments": [["2","Abby Carson"],["3","Abby Carson"]], "date": "2026-12-14T05:00:00.000Z"},
    {"pickupAssignments": [["a","Vilma Rychlik"],["c","Vilma Rychlik"]], "deliveryAssignments": [["1","Vilma Rychlik"],["3","Vilma Rychlik"]], "date": "2026-12-15T05:00:00.000Z"},
    {"pickupAssignments": [["Common Market 85","Martina Gallagher"]], "deliveryAssignments": [["Families in Need","Martina Gallagher"]], "date": "2026-12-16T05:00:00.000Z"},
    {"pickupAssignments": [["Roots Market Olney","Abby Carson"]], "deliveryAssignments": [["Beyond Shelter ","Abby Carson"]], "date": "2026-12-17T05:00:00.000Z"},
    {"pickupAssignments": [["a","Martina Gallagher"],["b","Martina Gallagher"],["c","Martina Gallagher"]], "deliveryAssignments": [["1","Martina Gallagher"],["2","Martina Gallagher"],["3","Martina Gallagher"]], "date": "2026-12-18T05:00:00.000Z"},
    {"pickupAssignments": [["Common Market 7th","Vilma Rychlik"]], "deliveryAssignments": [["Frederick Community Fridge","Vilma Rychlik"]], "date": "2026-12-19T05:00:00.000Z"}
  ]
});
