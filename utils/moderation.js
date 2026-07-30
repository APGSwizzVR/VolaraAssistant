const fs = require('fs');
const path = require('path');

const warningsPath = path.join(__dirname, '../data/warnings.json');

function ensureWarningsFile() {
    const directory = path.dirname(warningsPath);

    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, { recursive: true });
    }

    if (!fs.existsSync(warningsPath)) {
        fs.writeFileSync(warningsPath, '{}');
    }
}

function loadWarnings() {
    ensureWarningsFile();

    try {
        return JSON.parse(
            fs.readFileSync(warningsPath, 'utf8')
        );
    } catch (error) {
        console.error('Failed to load warnings:', error);
        return {};
    }
}

function saveWarnings(data) {
    ensureWarningsFile();

    fs.writeFileSync(
        warningsPath,
        JSON.stringify(data, null, 4)
    );
}

function addWarning(guildId, userId, warning) {
    const warnings = loadWarnings();

    if (!warnings[guildId]) {
        warnings[guildId] = {};
    }

    if (!warnings[guildId][userId]) {
        warnings[guildId][userId] = [];
    }

    warnings[guildId][userId].push({
        reason: warning.reason || 'No reason provided.',
        moderator: warning.moderator || 'Unknown',
        timestamp: warning.timestamp || Date.now()
    });

    saveWarnings(warnings);

    return warnings[guildId][userId];
}

function getWarnings(guildId, userId) {
    const warnings = loadWarnings();

    return warnings[guildId]?.[userId] || [];
}

function clearWarnings(guildId, userId) {
    const warnings = loadWarnings();

    if (!warnings[guildId]) {
        return false;
    }

    if (!warnings[guildId][userId]) {
        return false;
    }

    delete warnings[guildId][userId];

    saveWarnings(warnings);

    return true;
}

function getWarningCount(guildId, userId) {
    return getWarnings(guildId, userId).length;
}

function formatDuration(minutes) {
    if (minutes < 60) {
        return `${minutes} minute${minutes === 1 ? '' : 's'}`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
        return `${hours} hour${hours === 1 ? '' : 's'}`;
    }

    return `${hours} hour${hours === 1 ? '' : 's'} ${remainingMinutes} minute${remainingMinutes === 1 ? '' : 's'}`;
}

module.exports = {
    loadWarnings,
    saveWarnings,
    addWarning,
    getWarnings,
    clearWarnings,
    getWarningCount,
    formatDuration
};