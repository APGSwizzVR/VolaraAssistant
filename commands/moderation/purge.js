const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Delete multiple messages.')
        .addIntegerOption(option =>
            option
                .setName('amount')
                .setDescription('Number of messages to delete.')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');

        try {
            const deleted = await interaction.channel.bulkDelete(amount, true);

            await interaction.reply({
                content: `? Deleted ${deleted.size} message${deleted.size === 1 ? '' : 's'}.`,
                ephemeral: true
            });
        } catch (error) {
            console.error('Purge error:', error);

            await interaction.reply({
                content: '? Failed to delete the messages.',
                ephemeral: true
            });
        }
    }
};