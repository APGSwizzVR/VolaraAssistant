module.exports = {
    name: 'messageCreate',

    async execute(message) {
        if (message.author.bot) return;

        // Automoderation can be added here later.
        // Examples:
        // - Anti-spam
        // - Anti-invite
        // - Link filtering
        // - Bad word filtering
        // - Mention spam protection
    }
};