const {
    MessageFlags
} = require('discord.js');

const {
    handleInteraction: handleEmbedInteraction
} = require('../components/embeds/panel');

module.exports = {
    name: 'interactionCreate',

    async execute(interaction) {
        try {
            const handled =
                await handleEmbedInteraction(
                    interaction
                );

            if (handled) return;

            if (!interaction.isChatInputCommand()) {
                return;
            }

            const command =
                interaction.client.commands.get(
                    interaction.commandName
                );

            if (!command) {
                return interaction.reply({
                    content:
                        '? This command could not be found.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await command.execute(
                interaction
            );
        } catch (error) {
            console.error(
                `? Interaction error:`,
                error
            );

            const reply = {
                content:
                    '? Something went wrong while processing that interaction.',
                flags: MessageFlags.Ephemeral
            };

            if (
                interaction.replied ||
                interaction.deferred
            ) {
                await interaction.followUp(
                    reply
                ).catch(() => {});
            } else {
                await interaction.reply(
                    reply
                ).catch(() => {});
            }
        }
    }
};