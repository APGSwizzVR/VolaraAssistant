const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    MessageFlags
} = require('discord.js');

const {
    createSession,
    buildPanelEmbed,
    buildPanelComponents
} = require('../../components/embeds/panel');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('embed')
        .setDescription('Open the private embed builder.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const session = createSession(
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply({
            embeds: [buildPanelEmbed(session)],
            components: buildPanelComponents(session),
            flags: MessageFlags.Ephemeral
        });
    }
};