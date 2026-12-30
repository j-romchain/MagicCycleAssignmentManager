// @ts-check
/** @typedef {"Sunday"|"Monday"|"Tuesday"|"Wednesday"|"Thursday"|"Friday"|"Saturday"} Weekday */
/** @typedef {[string,string,string,string,string,string,string]} RawAssignees */
/** @typedef {[Person|null,Person|null,Person|null,Person|null,Person|null,Person|null,Person|null]} Assignees */
/**
 * @typedef {Object} Person
 * @prop {string} name
 * @prop {string} email
 */
/**
 * @typedef {Object} RawPickup
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {RawAssignees} assignees
 */
/**
 * @typedef {Object} Pickup
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {Assignees} assignees
 */
/**
 * @typedef {Object} RawDelivery
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {RawAssignees} assignees
 */
/**
 * @typedef {Object} Delivery
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {Assignees} assignees
 */
/** 
 * @typedef {Object} Assignment
 * @prop {number} dayNum
 * @prop {Weekday} dayName
 * @prop {[string,string][]} pickupAssignments
 * @prop {[string,string][]} deliveryAssignments
 */
/** 
 * @typedef {Object} RawRecentAssignmentDay
 * @prop {[string,string][]} pickupAssignments
 * @prop {[string,string][]} deliveryAssignments
 * @prop {Date | string} date
 */
/** 
 * @typedef {Object} RecentAssignmentDay
 * @prop {Assignment} assignment
 * @prop {Date} date
 */
/** 
 * @typedef {Object} CompiledAssignments
 * @prop {[string,RawAssignees][]} pickups
 * @prop {[string,RawAssignees][]} deliveries
 */
/**
 * @typedef {Object} ServerData
 * @prop {Map<string,string>} miscConfig
 * @prop {Person[]} people
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 * @prop {[Date,RecentAssignmentDay[]][]} recentAssignmentsByDate
 */
/**
 * @typedef {Object} RawServerData
 * @prop {string[]} miscConfigKeys
 * @prop {string[]} miscConfigValues
 * @prop {Person[]} people
 * @prop {RawPickup[]} pickups
 * @prop {RawDelivery[]} deliveries
 * @prop {RawRecentAssignmentDay[]} recentAssignments
 */