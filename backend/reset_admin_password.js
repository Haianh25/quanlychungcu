const db = require('./db');
const bcrypt = require('bcryptjs');

const resetAdminPassword = async () => {
    const newPassword = process.argv[2] || process.env.ADMIN_NEW_PASSWORD;
    if (!newPassword) {
        console.error('Usage: node reset_admin_password.js <new_password>');
        console.error('Or set the ADMIN_NEW_PASSWORD environment variable.');
        process.exit(1);
    }

    try {
        console.log('Generating salt...');
        const salt = await bcrypt.genSalt(10);
        console.log('Hashing password...');
        const passwordHash = await bcrypt.hash(newPassword, salt);

        console.log('Updating admin password in database...');
        const res = await db.query(
            "UPDATE users SET password_hash = $1 WHERE role = 'admin' RETURNING email",
            [passwordHash]
        );

        if (res.rowCount > 0) {
            console.log(`Successfully reset password for ${res.rowCount} admin(s):`);
            res.rows.forEach(row => console.log(`- ${row.email}`));
        } else {
            console.log('No admin user found to update.');
        }
    } catch (err) {
        console.error('Error resetting password:', err);
        process.exit(1);
    }
    process.exit(0);
};

resetAdminPassword();
