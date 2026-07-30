const { PermissionFlagsBits } = require('discord.js');

function hasPermission(member, permission) {
    if (!member) return false;

    return member.permissions.has(permission);
}

function isStaff(member) {
    if (!member) return false;

    return member.permissions.has(PermissionFlagsBits.ModerateMembers) ||
        member.permissions.has(PermissionFlagsBits.KickMembers) ||
        member.permissions.has(PermissionFlagsBits.BanMembers) ||
        member.permissions.has(PermissionFlagsBits.ManageMessages) ||
        member.permissions.has(PermissionFlagsBits.ManageGuild);
}

function canModerate(executor, target) {
    if (!executor || !target) return false;

    if (executor.id === target.id) return false;

    if (target.guild.ownerId === target.id) return false;

    if (executor.guild.ownerId === executor.id) {
        return true;
    }

    return target.roles.highest.position < executor.roles.highest.position;
}

function canBotModerate(guild, target) {
    if (!guild || !target) return false;

    const botMember = guild.members.me;

    if (!botMember) return false;

    if (target.id === guild.ownerId) return false;

    return target.roles.highest.position < botMember.roles.highest.position;
}

function canManageRole(guild, executor, role) {
    if (!guild || !executor || !role) return false;

    if (role.managed) return false;

    const botMember = guild.members.me;

    if (!botMember) return false;

    if (role.position >= botMember.roles.highest.position) {
        return false;
    }

    if (
        guild.ownerId !== executor.id &&
        role.position >= executor.roles.highest.position
    ) {
        return false;
    }

    return true;
}

module.exports = {
    hasPermission,
    isStaff,
    canModerate,
    canBotModerate,
    canManageRole
};