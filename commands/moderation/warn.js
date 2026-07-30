const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const warningsPath = path.join(__dirname, '../../data/warnings.json');

function loadWarnings() {
    try {
        if (!fs.existsSync(warningsPath)) {
            fs.writeFileSync(warningsPath, '{}');
        }

        return JSON.parse(fs.readFileSync(warningsPath, 'utf8'));
    } catch (error) {
        console.error('Failed to load warnings:', error);
        return {};
    }
}

function saveWarnings(data) {
    fs.writeFileSync(
        warningsPath,
        JSON.stringify(data, null, 4)
    );
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn a member.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The member to warn.')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the warning.')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'No reason provided.';

        if (user.bot) {
            return interaction.reply({
                content: '? You cannot warn a bot.',
                ephemeral: true
            });
        }

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '? You cannot warn yourself.',
                ephemeral: true
            });
        }

        const warnings = loadWarnings();

        if (!warnings[interaction.guild.id]) {
            warnings[interaction.guild.id] = {};
        }

        if (!warnings[interaction.guild.id][user.id]) {
            warnings[interaction.guild.id][user.id] = [];
        }

        warnings[interaction.guild.id][user.id].push({
            reason,
            moderator: interaction.user.id,
            timestamp: Date.now()
        });

        saveWarnings(warnings);

        const warningCount = warnings[interaction.guild.id][user.id].length;

        const embed = new EmbedBuilder()
            .setTitle('Member Warned')
            .setColor(0xFEE75C)
            .addFields(
                {
                    name: 'User',
                    value: `${user.tag} (<@${user.id}>)`,
                    inline: true
                },
                {
                    name: 'Warnings',
                    value: `${warningCount}`,
                    inline: true
                },
                {
                    name: 'Moderator',
                    value: interaction.user.tag,
                    inline: true
                },
                {
                    name: 'Reason',
                    value: reason
                }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};