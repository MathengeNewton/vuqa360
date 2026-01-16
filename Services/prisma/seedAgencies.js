const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser'); // Use csv-parser to read CSV files
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Function to load agencies from the CSV file
async function loadAgenciesFromCSV() {
    const filePath = path.join(__dirname, 'migration_data/agencies.csv'); // Specify your CSV file path
    const agencies = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => agencies.push(row))
            .on('end', () => resolve(agencies))
            .on('error', (error) => reject(error));
    });
}

async function seedAgencies() {
    try {
        // Load agency data from the CSV file
        const agencyData = await loadAgenciesFromCSV();

        // Separate SUPERCAPACCOUNT and CAPACCOUNT agencies
        const superCapAccounts = agencyData.filter(
            (agency) => agency.agencyType === 'SUPERCAPACCOUNT'
        );
        const capAccounts = agencyData.filter(
            (agency) => agency.agencyType === 'CAPACCOUNT'
        );

       // Helper function to create agency
async function createAgency(agency) {
    try {
        // Check if the parent agency exists before proceeding
        if (agency.parentAgencyId) {
            const parentAgency = await prisma.agency.findUnique({
                where: { id: agency.parentAgencyId },
            });
            if (!parentAgency) {
                console.warn(`Parent agency with ID ${agency.parentAgencyId} does not exist. Skipping agency creation for ${agency.name}.`);
                return; // Skip creation if parent doesn't exist
            }
        }

        // Check if the agency already exists based on unique constraints (like id or name)
        const existingAgency = await prisma.agency.findUnique({
            where: { id: agency.id },
        });
        if (existingAgency) {
            console.warn(`Agency with ID ${agency.id} already exists. Skipping.`);
            return; // Skip creation if the agency exists
        }

        // Proceed to create the agency
        await prisma.agency.create({ data: {
            ...agency,
            id:agency.id,
            old_id:agency.old_id,
            created_at: new Date()
        } });
        console.log(`Created agency: ${agency.name}`);
    } catch (error) {
        console.error(`Error creating agency ${agency.name}: ${error.message}`);
    }
}


        // Create SUPERCAPACCOUNT agencies first
        for (const agency of superCapAccounts) {
            await createAgency({
                ...agency,
                status:true,
                parentAgencyId:null,
                created_at: new Date(),
                updated_at: new Date(),
            });
        }

        // Create CAPACCOUNT agencies (which may reference SUPERCAPACCOUNT agencies)
        for (const agency of capAccounts) {
            await createAgency({
                ...agency,
                status:true,
                created_at: new Date(),
                updated_at: new Date(),
                parentAgencyId: '61b55d7f-1b72-49f2-8f0b-1d947ba033bf'
            });
        }

        console.log('Agencies seeded successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error seeding data:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// seedAgencies().catch((error) => {
//     console.error('Unexpected error:', error);
//     prisma.$disconnect();
// });

