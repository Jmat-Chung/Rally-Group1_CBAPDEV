
const db = require('./models/db');

const players = [
    {
        fName: "Shintaroh",
        lName: "Nomoto",
        email: "shintaroh.nomoto@rally.com",
        pw: "password123",
        bday: new Date("2000-01-01"),
        uname: "shintaroh",
        accountType: "player",
        rating: "3.5",
        location: "",
        bio: "",
        friends: [],
        communities: [],
        matchCount: 0,
        matchWin: 0,
        matchLose: 0,
        requestReceived: [],
        requestSent: []
    },
    {
        fName: "Jhobert",
        lName: "Ricalde",
        email: "jhobert.ricalde@rally.com",
        pw: "password123",
        bday: new Date("2000-01-01"),
        uname: "jhobert",
        accountType: "player",
        rating: "3.5",
        location: "",
        bio: "",
        friends: [],
        communities: [],
        matchCount: 0,
        matchWin: 0,
        matchLose: 0,
        requestReceived: [],
        requestSent: []
    },
    {
        fName: "Victor",
        lName: "Vasco",
        email: "victor.vasco@rally.com",
        pw: "password123",
        bday: new Date("2000-01-01"),
        uname: "victor",
        accountType: "player",
        rating: "3.5",
        location: "",
        bio: "",
        friends: [],
        communities: [],
        matchCount: 0,
        matchWin: 0,
        matchLose: 0,
        requestReceived: [],
        requestSent: []
    },
    {
        fName: "Zach",
        lName: "Cruz",
        email: "zach.cruz@rally.com",
        pw: "password123",
        bday: new Date("2000-01-01"),
        uname: "zach",
        accountType: "player",
        rating: "3.5",
        location: "",
        bio: "",
        friends: [],
        communities: [],
        matchCount: 0,
        matchWin: 0,
        matchLose: 0,
        requestReceived: [],
        requestSent: []
    }
];

async function populatePlayers() {
    try {
        let inserted = 0;
        let skipped = 0;

        for (const player of players) {
            const existingPlayer = await db.findOne("users", {
                $or: [
                    { uname: player.uname },
                    { email: player.email }
                ]
            });

            if (existingPlayer) {
                console.log(`Skipped ${player.uname}: already exists.`);
                skipped++;
                continue;
            }

            await db.insertOne("users", player);
            console.log(`Inserted player: ${player.fName} ${player.lName}`);
            inserted++;
        }

        console.log("\nDatabase population completed!");
        console.log(`Players inserted: ${inserted}`);
        console.log(`Players skipped: ${skipped}`);

    } catch (error) {
        console.error("Error populating database:", error);
    }
}

populatePlayers();
