module.exports = {
    name: 'ready',
    once: true,

    execute(client) {
        console.log(`? ${client.user.tag} is online.`);
        console.log(`?? Serving ${client.guilds.cache.size} server(s).`);

        client.user.setPresence({
            activities: [
                {
                    name: 'Community Moderation',
                    type: 3
                }
            ],
            status: 'online'
        });
    }
};