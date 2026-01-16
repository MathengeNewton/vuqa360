const parseDates =()=>{
    const now = new Date();
    const tripDateObj = new Date(trip_date);
    const todayEAT = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
    tripDateObj.setHours(0, 0, 0, 0);
    todayEAT.setHours(0, 0, 0, 0);
    return {
        tripDateObj,
        todayEAT,
        tomorrowEAT,
    }
}

module.exports = { parseDates };