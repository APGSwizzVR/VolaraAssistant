require('dotenv').config();

const fs = require('fs');
const path = require('path');

const {
    REST,
    Routes
} = require('discord.js');

const commands = [];

const commandsPath = path.join(__dirname, 'commands');

function loadCommands(directory) {
    const files = fs.readdirSync(directory);

    for (const file of files) {
        const filePath = path.join(directory, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            loadCommands(filePath);
            continue;
        }

        if (!file.endsWith('.js')) continue;

        try {
            const command = require(filePath);

            if (!command.data || !command.execute) {
                console.warn(`Skipped invalid command: ${filePath}`);
                continue;
            }

            commands.push(command.data.toJSON());

            console.log(`Prepared /${command.data.name}`);
        } catch (error) {
            console.error(`Failed to load ${filePath}:`, error);
        }
    }
}

loadCommands(commandsPath);

if (!process.env.TOKEN) {
    console.error('? TOKEN is missing from .env');
    process.exit(1);
}

if (!process.env.CLIENT_ID) {
    console.error('? CLIENT_ID is missing from .env');
    process.exit(1);
}

if (!process.env.GUILD_ID) {
    console.error('? GUILD_ID is missing from .env');
    process.exit(1);
}

const rest = new REST({
    version: '10'
}).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log(`\n?? Registering ${commands.length} commands...`);

        await rest.put(
            Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            ),
            {
                body: commands
            }
        );

        console.log('? All slash commands registered successfully.');
    } catch (error) {
        console.error('? Failed to register commands:', error);
        process.exit(1);
    }
})();