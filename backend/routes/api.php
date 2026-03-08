<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\QuizController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Chat endpoints
Route::post('/chat', [ChatController::class, 'send']);

// Quiz endpoints
Route::get('/quiz', [QuizController::class, 'generate']);
Route::post('/quiz/answer', [QuizController::class, 'submitAnswer']);
Route::get('/analytics', [QuizController::class, 'analytics']);

// Mentorship endpoints
Route::post('/mentorship/start', [\App\Http\Controllers\Api\MentorshipController::class, 'start']);
Route::post('/mentorship/reply', [\App\Http\Controllers\Api\MentorshipController::class, 'reply']);
Route::get('/mentorship/{id}', [\App\Http\Controllers\Api\MentorshipController::class, 'getSession']);
