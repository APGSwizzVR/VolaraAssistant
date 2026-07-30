const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('role')
        .setDescription('Manage a member role.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Add a role to a member.')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('The member.')
                        .setRequired(true)
                )
                .addRoleOption(option =>
                    option
                        .setName('role')
                        .setDescription('The role to add.')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Remove a role from a member.')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('The member.')
                        .setRequired(true)
                )
                .addRoleOption(option =>
                    option
                        .setName('role')
                        .setDescription('The role to remove.')
                        .setRequired(true)
                )
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const user = interaction.options.getUser('user');
        const role = interaction.options.getRole('role');

        const member = await interaction.guild.members
            .fetch(user.id)
            .catch(() => null);

        if (!member) {
            return interaction.reply({
                content: '? That user is not in the server.',
                ephemeral: true
            });
        }

        if (role.managed) {
            return interaction.reply({
                content: '? That role is managed by Discord or another integration and cannot be manually assigned.',
                ephemeral: true
            });
        }

        if (
            role.position >= interaction.guild.members.me.roles.highest.position
        ) {
            return interaction.reply({
                content: '? I cannot manage that role because it is equal to or higher than my highest role.',
                ephemeral: true
            });
        }

        if (
            role.position >= interaction.member.roles.highest.position &&
            interaction.guild.ownerId !== interaction.user.id
        ) {
            return interaction.reply({
                content: '? You cannot manage a role equal to or higher than your highest role.',
                ephemeral: true
            });
        }

        try {
            if (subcommand === 'add') {
                if (member.roles.cache.has(role.id)) {
                    return interaction.reply({
                        content: `? ${user} already has ${role}.`,
                        ephemeral: true
                    });
                }

                await member.roles.add(
                    role,
                    `Added by ${interaction.user.tag}`
                );

                return interaction.reply({
                    content: `? Added ${role} to ${user}.`
                });
            }

            if (subcommand === 'remove') {
                if (!member.roles.cache.has(role.id)) {
                    return interaction.reply({
                        content: `? ${user} does not have ${role}.`,
                        ephemeral: true
                    });
                }

                await member.roles.remove(
                    role,
                    `Removed by ${interaction.user.tag}`
                );

                return interaction.reply({
                    content: `? Removed ${role} from ${user}.`
                });
            }
        } catch (error) {
            console.error('Role command error:', error);

            return interaction.reply({
                content: '? Failed to update that member\'s roles.',
                ephemeral: true
            });
        }
    }
};