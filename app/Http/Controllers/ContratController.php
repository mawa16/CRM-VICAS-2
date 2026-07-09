<?php

namespace App\Http\Controllers;

use App\Models\Contrat;
use Illuminate\Http\Request;

class ContratController extends Controller
{
    public function index()
    {
        return Contrat::with('client', 'avenants')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'reference' => 'required|string|unique:contrats',
            'description' => 'nullable|string',
            'montant' => 'required|numeric',
            'banque' => 'nullable|string',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'client_id' => 'required|exists:clients,id',
            'document' => 'nullable|file|mimes:pdf,png,jpg,jpeg|max:10240',
        ]);

        if ($request->hasFile('document')) {
            $data['pdf_path'] = $request->file('document')->store('contrats', 'public');
        }

        $data['created_by'] = $request->user()->id;
        unset($data['document']);

        $contrat = Contrat::create($data);

        return response()->json($contrat, 201);
    }

    public function show(Contrat $contrat)
    {
        return $contrat->load('client', 'chantiers', 'avenants');
    }

    public function update(Request $request, Contrat $contrat)
    {
        $data = $request->validate([
            'reference' => 'required|string|unique:contrats,reference,' . $contrat->id,
            'description' => 'nullable|string',
            'montant' => 'required|numeric',
            'banque' => 'nullable|string',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'client_id' => 'required|exists:clients,id',
            'document' => 'nullable|file|mimes:pdf,png,jpg,jpeg|max:10240',
        ]);

        if ($request->hasFile('document')) {
            if ($contrat->pdf_path) {
                \Storage::disk('public')->delete($contrat->pdf_path);
            }
            $data['pdf_path'] = $request->file('document')->store('contrats', 'public');
        }
        unset($data['document']);

        $contrat->update($data);

        return $contrat;
    }

    public function destroy(Contrat $contrat)
    {
        $contrat->delete();

        return response()->json(['message' => 'Contrat supprimé']);
    }

    public function renew(Request $request, Contrat $contrat)
    {
        $data = $request->validate([
            'nouvelle_date_fin' => 'required|date|after:' . $contrat->date_fin,
            'motif' => 'required|string',
            'montant_additionnel' => 'nullable|numeric|min:0',
        ]);

        $contrat->avenants()->create([
            'motif' => $data['motif'],
            'ancienne_date_fin' => $contrat->date_fin,
            'nouvelle_date_fin' => $data['nouvelle_date_fin'],
            'montant_additionnel' => $data['montant_additionnel'] ?? 0.0,
        ]);

        $contrat->date_fin = $data['nouvelle_date_fin'];
        if (isset($data['montant_additionnel']) && $data['montant_additionnel'] > 0) {
            $contrat->montant += $data['montant_additionnel'];
        }
        $contrat->save();

        return response()->json($contrat->load('client', 'avenants'));
    }
}