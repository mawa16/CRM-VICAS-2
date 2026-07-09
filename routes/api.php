<?php

use App\Http\Controllers\ClientController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ContratController;
use App\Http\Controllers\ChantierController;
use App\Http\Controllers\AvancementController;
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\BlocageController;
use App\Models\Notification;
use App\Models\User;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\UserController;

// Routes publiques (pas besoin d'être connecté)
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Routes protégées (il faut être connecté)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});
Route::middleware(['auth:sanctum', 'role:commercial,direction,admin'])->group(function () {
    Route::apiResource('clients', ClientController::class);
    Route::post('contrats/{contrat}/renew', [ContratController::class, 'renew']);
    Route::apiResource('contrats', ContratController::class);
});
Route::middleware(['auth:sanctum', 'role:direction,admin,chef_chantier'])->group(function () {
    Route::get('/chantiers', [ChantierController::class, 'index']);
    Route::get('/chantiers/{chantier}', [ChantierController::class, 'show']);
    Route::put('/chantiers/{chantier}', [ChantierController::class, 'update']);
    Route::patch('/chantiers/{chantier}', [ChantierController::class, 'update']);
});

Route::middleware(['auth:sanctum', 'role:direction,admin'])->group(function () {
    Route::post('/chantiers', [ChantierController::class, 'store']);
    Route::delete('/chantiers/{chantier}', [ChantierController::class, 'destroy']);
});
Route::middleware(['auth:sanctum', 'role:direction,admin,chef_chantier'])->group(function () {
    Route::get('/chantiers/{chantier}/avancements', [AvancementController::class, 'index']);
});

Route::middleware(['auth:sanctum', 'role:chef_chantier'])->group(function () {
    Route::post('/chantiers/{chantier}/avancements', [AvancementController::class, 'store']);
});
Route::middleware(['auth:sanctum', 'role:direction,admin,chef_chantier'])->group(function () {
    Route::get('/chantiers/{chantier}/photos', [PhotoController::class, 'index']);
    Route::delete('/photos/{photo}', [PhotoController::class, 'destroy']);
});

Route::middleware(['auth:sanctum', 'role:chef_chantier'])->group(function () {
    Route::post('/chantiers/{chantier}/photos', [PhotoController::class, 'store']);
});
Route::middleware(['auth:sanctum', 'role:direction,admin,chef_chantier'])->group(function () {
    Route::get('/chantiers/{chantier}/blocages', [BlocageController::class, 'index']);
});

Route::middleware(['auth:sanctum', 'role:chef_chantier'])->group(function () {
    Route::post('/chantiers/{chantier}/blocages', [BlocageController::class, 'store']);
});

Route::middleware(['auth:sanctum', 'role:direction,admin,chef_chantier'])->group(function () {
    Route::patch('/blocages/{blocage}', [BlocageController::class, 'update']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}/lu', [NotificationController::class, 'markAsRead']);
    Route::get('/photos', [PhotoController::class, 'globalIndex']);
});
Route::middleware(['auth:sanctum', 'role:direction,admin,chef_chantier'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
});
Route::middleware(['auth:sanctum', 'role:admin,direction'])->group(function () {
    Route::get('/users', [UserController::class, 'index']);
});
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::post('/users', [UserController::class, 'store']);
    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);
    Route::patch('/users/{user}/toggle-active', [UserController::class, 'toggleActive']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/types-travaux', function () {
        $path = storage_path('app/types_travaux.json');
        if (!file_exists($path)) {
            $initial = ["Construction", "Curage", "Pose réseaux", "Génie civil", "Réhabilitation"];
            file_put_contents($path, json_encode($initial, JSON_PRETTY_PRINT));
        }
        return response()->json(json_decode(file_get_contents($path)));
    });
});

Route::middleware(['auth:sanctum', 'role:admin,direction'])->group(function () {
    Route::post('/types-travaux', function (Illuminate\Http\Request $request) {
        $request->validate(['nom' => 'required|string']);
        $path = storage_path('app/types_travaux.json');
        $types = file_exists($path) ? json_decode(file_get_contents($path), true) : ["Construction", "Curage", "Pose réseaux", "Génie civil", "Réhabilitation"];
        if (!in_array($request->nom, $types)) {
            $types[] = $request->nom;
            file_put_contents($path, json_encode($types, JSON_PRETTY_PRINT));
        }
        return response()->json($types);
    });

    Route::put('/types-travaux', function (Illuminate\Http\Request $request) {
        $request->validate([
            'ancien' => 'required|string',
            'nouveau' => 'required|string'
        ]);
        $path = storage_path('app/types_travaux.json');
        $types = file_exists($path) ? json_decode(file_get_contents($path), true) : ["Construction", "Curage", "Pose réseaux", "Génie civil", "Réhabilitation"];
        $key = array_search($request->ancien, $types);
        if ($key !== false) {
            $types[$key] = $request->nouveau;
            file_put_contents($path, json_encode($types, JSON_PRETTY_PRINT));
        }
        return response()->json($types);
    });

    Route::delete('/types-travaux', function (Illuminate\Http\Request $request) {
        $request->validate(['nom' => 'required|string']);
        $path = storage_path('app/types_travaux.json');
        $types = file_exists($path) ? json_decode(file_get_contents($path), true) : ["Construction", "Curage", "Pose réseaux", "Génie civil", "Réhabilitation"];
        $key = array_search($request->nom, $types);
        if ($key !== false) {
            $keyIndex = array_search($request->nom, $types);
            unset($types[$keyIndex]);
            $types = array_values($types);
            file_put_contents($path, json_encode($types, JSON_PRETTY_PRINT));
        }
        return response()->json($types);
    });
});