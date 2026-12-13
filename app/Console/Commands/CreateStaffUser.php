<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class CreateStaffUser extends Command
{
    protected $signature = 'clinic:create-staff';

    protected $description = 'Create a clinic staff account using a hidden password prompt';

    public function handle(): int
    {
        if (! $this->input->isInteractive()) {
            $this->error('Run this command interactively to enter the staff credentials.');

            return self::FAILURE;
        }

        $details = [
            'name' => trim((string) $this->ask('Staff name')),
            'email' => Str::lower(trim((string) $this->ask('Email address'))),
        ];

        $validator = Validator::make($details, [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:254', 'unique:users,email'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $password = (string) $this->secret('Password (at least 12 characters)', false);

        if (Str::length($password) < 12 || strlen($password) > 72) {
            $this->error('Use a password of at least 12 characters and at most 72 bytes.');

            return self::FAILURE;
        }

        if ($password !== $this->secret('Confirm password', false)) {
            $this->error('The passwords do not match.');

            return self::FAILURE;
        }

        $user = new User($details);
        $user->password = $password;
        $user->is_staff = true;

        try {
            $user->save();
        } catch (UniqueConstraintViolationException) {
            $this->error('This email address already belongs to an account.');

            return self::FAILURE;
        }

        $this->info('Staff account created.');

        return self::SUCCESS;
    }
}
