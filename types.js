// @ts-check
/** @typedef {"Sunday"|"Monday"|"Tuesday"|"Wednesday"|"Thursday"|"Friday"|"Saturday"} Weekday */
/** @typedef {[boolean,boolean,boolean,boolean,boolean,boolean,boolean]} WeekBools */
/**
 * @typedef {Object} Person
 * @prop {string} name
 * @prop {string} email
 */
/**
 * @typedef {Object} Pickup
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {WeekBools} days
 */
/**
 * @typedef {Object} Delivery
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {WeekBools} days
 */
/** 
 * @typedef {Object} Assignment
 * @prop {string} name
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 */
/** 
 * @typedef {Object} RawAssignment
 * @prop {string} name
 * @prop {string[]} pickups
 * @prop {string[]} deliveries
 */
/** 
 * @typedef {Object} RawRecentAssignment
 * @prop {RawAssignment} assignment
 * @prop {Date | string} date
 * @prop {string} assignmentID
 */
/** 
 * @typedef {Object} RecentAssignment
 * @prop {Assignment} assignment
 * @prop {Date} date
 * @prop {string} assignmentID
 */
/**
 * @typedef {Object} RawCurrentAssignment
 * @prop {RawAssignment} assignment
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} CurrentAssignment
 * @prop {Assignment} assignment
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} RawCurrentAssignmentDay
 * @prop {RawCurrentAssignment[]} assignments
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} CurrentAssignmentDay
 * @prop {CurrentAssignment[]} assignments
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} ServerData
 * @prop {Map<string,string>} miscConfig
 * @prop {Person[]} people
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 * @prop {[Date,RecentAssignment[]][]} recentAssignmentsByDate
 * @prop {CurrentAssignmentDay[]} currentAssignments
 */
/**
 * @typedef {Object} RawServerData
 * @prop {string[]} miscConfigKeys
 * @prop {string[]} miscConfigValues
 * @prop {Person[]} people
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 * @prop {RawRecentAssignment[]} recentAssignments
 * @prop {RawCurrentAssignmentDay[]} currentAssignments
 */