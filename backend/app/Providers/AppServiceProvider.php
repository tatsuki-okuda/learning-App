<?php

declare(strict_types=1);
namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(
            \App\Interfaces\OllamaServiceInterface::class,
            \App\Services\OllamaService::class
        );

        $this->app->bind(
            \App\Interfaces\ChatHistoryRepositoryInterface::class,
            \App\Repositories\ChatHistoryRepository::class
        );

        $this->app->bind(
            \App\Interfaces\QuizRepositoryInterface::class,
            \App\Repositories\QuizRepository::class
        );

        $this->app->bind(
            \App\Interfaces\QuizResultRepositoryInterface::class,
            \App\Repositories\QuizResultRepository::class
        );
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
