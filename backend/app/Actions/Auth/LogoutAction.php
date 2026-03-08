<?php

declare(strict_types=1);

namespace App\Actions\Auth;

use App\Models\User;

class LogoutAction
{
    /**
     * Revoke the current user's token.
     *
     * @param User $user
     * @return void
     */
    public function execute(User $user): void
    {
        // currentAccessToken() returns the instance of the token used to authenticate the current request.
        $user->currentAccessToken()->delete();
    }
}
