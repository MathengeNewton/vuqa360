const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Paths for stages.csv and faulty_stages.csv
const stagesFilePath = path.resolve(__dirname, 'migration_data/stages.csv');
const faultyStagesFilePath = path.resolve(__dirname, 'migration_data/faulty_stages.csv');

// Helper function to load stages from CSV
function loadStagesFromCSV() {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(stagesFilePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Helper function to write faulty stages to faulty_stages.csv
async function writeFaultyStagesToCSV(stages) {
    if (stages.length === 0) return; // Skip if no faulty records

    const header = Object.keys(stages[0]).join(',') + '\n';
    const rows = stages.map(stage => Object.values(stage).join(',')).join('\n');

    try {
        fs.writeFileSync(faultyStagesFilePath, header + rows, { encoding: 'utf8' });
        console.log('Faulty stages have been written to faulty_stages.csv.');
    } catch (error) {
        console.error('Error writing faulty stages to CSV:', error);
    }
}

async function seedStages() {
    try {
        const stages = await loadStagesFromCSV();
        const faultyStages = []; // Store faulty stages

        for (const stage of stages) {
            try {
                // Insert stage into the database
                await prisma.stage.create({
                    data: {
                        id: stage.id,
                        old_id: `${stage.old_id}`,
                        name: stage.name,
                        route: { connect: { id: stage.routeId } },
                        coordinates: stage.coordinates || null,
                        distance_from_source: parseFloat(stage.distance_from_source) || 0.0,
                        created_at: stage.created_at ? new Date(stage.created_at) : new Date(),
                        updated_at: stage.updated_at ? new Date(stage.updated_at) : null,
                    },
                });

                console.log(`Stage ${stage.name} seeded successfully.`);
            } catch (error) {
                console.error(`Error creating stage ${stage.name}:`, error);
                SentryErrorLogging(error);
                faultyStages.push(stage); // Collect faulty stage data
            }
        }

        // Write faulty stages to CSV if any exist
        await writeFaultyStagesToCSV(faultyStages);

        console.log('Stage seeding completed successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error seeding stages:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the seeding function
// seedStages().catch((error) => {
//     console.error('Seeding failed:', error);
//     prisma.$disconnect();
// });
