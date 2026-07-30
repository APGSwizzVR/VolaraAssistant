require('dotenv').config();

const fs = require('fs');
const path = require('path');

const {
    Client,
    Collection,
    GatewayIntentBits,
    Partials
} = require('discord.js');

const logger = require('./utils/logger');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [
        Partials.Channel,
        Partials.Message,
        Partials.User,
        Partials.GuildMember
    ]
});

client.commands = new Collection();

/*
 * Load commands
 */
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
                logger.warn(`Skipped invalid command: ${filePath}`);
                continue;
            }

            client.commands.set(
                command.data.name,
                command
            );

            logger.info(`Loaded command: /${command.data.name}`);
        } catch (error) {
            logger.error(`Failed to load command: ${filePath}`, error);
        }
    }
}

loadCommands(commandsPath);

/*
 * Load events
 */
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs
    .readdirSync(eventsPath)
    .filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);

    try {
        const event = require(filePath);

        if (!event.name || !event.execute) {
            logger.warn(`Skipped invalid event: ${file}`);
            continue;
        }

        if (event.once) {
            client.once(
                event.name,
                (...args) => event.execute(...args)
            );
        } else {
            client.on(
                event.name,
                (...args) => event.execute(...args)
            );
        }

        logger.info(`Loaded event: ${event.name}`);
    } catch (error) {
        logger.error(`Failed to load event: ${file}`, error);
    }
}

/*
 * Process error handling
 */
process.on('unhandledRejection', error => {
    logger.error('Unhandled promise rejection', error);
});

process.on('uncaughtException', error => {
    logger.error('Uncaught exception', error);
});

/*
 * Login
 */
if (!process.env.TOKEN) {
    logger.error('TOKEN is missing from the .env file.');
    process.exit(1);
}

client.login(process.env.TOKEN)
    .then(() => {
        logger.success('Bot login successful.');
    })
    .catch(error => {
        logger.error('Failed to login to Discord.', error);
        process.exit(1);
    });