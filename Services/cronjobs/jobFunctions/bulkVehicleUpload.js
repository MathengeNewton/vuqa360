const uploadBulkVehicles = async (prisma, vehicles) => {
    const errors = [];

    const insertVehicle = async (vehicleData) => {
        try {
            const regNo = vehicleData.registration.toLowerCase().replace(/\s+/g, '');
            const existingVehicle = await prisma.vehicle.findUnique({ where: { registration: regNo } });
            if (existingVehicle) {
                console.log(`Vehicle with registration ${regNo} already exists.`);
                return;
            }

            const existingFleetVehicle = await prisma.vehicle.findUnique({ where: { fleet_number: vehicleData.fleet_number } });
            if (existingFleetVehicle) {
                console.log(`Vehicle with fleet number ${vehicleData.fleet_number} already exists.`);
                return;
            }

            const existingDefaultDriver = await prisma.vehicle.findUnique({ where: { driver_id: vehicleData.driver_id } });
            if (existingDefaultDriver) {
                console.log(`Driver with ID ${vehicleData.driver_id} already associated with another vehicle.`);
                return;
            }

            const newVehicle = await prisma.vehicle.create({
                data: {
                    registration: regNo,
                    fleet_number: vehicleData.fleet_number,
                    driver_id: vehicleData.driver_id || null,
                    status: vehicleData.status,
                    ownership: vehicleData.ownership,
                    fuel_type: vehicleData.fuel_type,
                    make: vehicleData.make,
                    model: vehicleData.model,
                    service_mileage: vehicleData.service_mileage,
                    current_mileage: vehicleData.current_mileage,
                    next_inspection: new Date(vehicleData.next_inspection),
                    insurance_expiry: null,
                    vehicle_picture: vehicleData.vehicle_picture || null,
                    km_litre: vehicleData.km_litre,
                    capacity: vehicleData.capacity,
                },
            });

            console.log(`Vehicle with registration ${regNo} created successfully.`);
        } catch (error) {
            console.error('Error uploading vehicle:', error);
            SentryErrorLogging(error);
            errors.push(vehicleData);
        }
    };

    for (const vehicleData of vehicles) {
        await insertVehicle(vehicleData);
    }

    if (errors.length > 0) {
        console.log('Failed to upload the following vehicles:');
        errors.forEach((failedVehicle) => {
            console.log(failedVehicle);
        });
    }
};

module.exports = { uploadBulkVehicles };
