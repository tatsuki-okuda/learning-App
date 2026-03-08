<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\MentorshipController;
use App\Http\Controllers\Api\QuizController;

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Chat endpoints
    Route::post('/chat', [ChatController::class, 'send']);

    // Quiz endpoints
    Route::get('/quiz', [QuizController::class, 'generate']);
    Route::post('/quiz/answer', [QuizController::class, 'submitAnswer']);
    Route::get('/analytics', [QuizController::class, 'analytics']);

    // Mentorship endpoints
    Route::post('/mentorship/start', [MentorshipController::class, 'start']);
    Route::post('/mentorship/reply', [MentorshipController::class, 'reply']);
    Route::get('/mentorship/{id}', [MentorshipController::class, 'getSession']);
});
