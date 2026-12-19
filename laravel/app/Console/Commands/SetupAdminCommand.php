<?php

namespace App\Console\Commands;

use App\Models\Admin;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class SetupAdminCommand extends Command
{
    protected $signature = 'admin:setup';

    protected $description = 'Securely create the initial admin account with a strong password (min 12 characters)';

    public function handle(): int
    {
        if (Admin::count() > 0) {
            $this->warn('An admin account already exists. Existing credentials will not be overwritten.');
            return self::SUCCESS;
        }

        $name = trim((string) $this->ask('Admin full name', "Rabbi's Garden Admin"));
        $email = strtolower(trim((string) $this->ask('Admin email address')));

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Please provide a valid email address.');
            return self::FAILURE;
        }

        $password = (string) $this->secret('Admin password (minimum 12 characters)');
        $confirm = (string) $this->secret('Confirm admin password');

        if (strlen($password) < 12) {
            $this->error('Password must be at least 12 characters long.');
            return self::FAILURE;
        }

        if ($password !== $confirm) {
            $this->error('Password confirmation does not match.');
            return self::FAILURE;
        }

        Admin::create([
            'name' => $name !== '' ? $name : "Rabbi's Garden Admin",
            'email' => $email,
            'password' => Hash::make($password),
        ]);

        $this->info("Admin account created securely for {$email}.");
        return self::SUCCESS;
    }
}
