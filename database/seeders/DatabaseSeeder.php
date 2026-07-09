<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Client;
use App\Models\Contrat;
use App\Models\Chantier;
use App\Models\Avancement;
use App\Models\Photo;
use App\Models\Blocage;
use App\Models\Notification;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Clear Existing Data (reverse order of dependencies)
        Notification::truncate();
        Blocage::truncate();
        Photo::truncate();
        Avancement::truncate();
        Chantier::truncate();
        Contrat::truncate();
        Client::truncate();
        User::truncate();

        // 2. Create Users
        $usersData = [
            [
                'name' => 'Cheikh Tidiane Ndiaye',
                'email' => 'c.ndiaye@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'direction',
                'is_active' => true,
            ],
            [
                'name' => 'Ibrahima Diallo',
                'email' => 'i.diallo@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'chef_chantier',
                'is_active' => true,
            ],
            [
                'name' => 'Mariama Sow',
                'email' => 'm.sow@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'chef_chantier',
                'is_active' => true,
            ],
            [
                'name' => 'Ousmane Faye',
                'email' => 'o.faye@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'chef_chantier',
                'is_active' => true,
            ],
            [
                'name' => 'Aminata Diop',
                'email' => 'a.diop@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'commercial',
                'is_active' => true,
            ],
            [
                'name' => 'Pape Sarr',
                'email' => 'p.sarr@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'chef_chantier',
                'is_active' => false, // Inactif pour démo de validation admin
            ],
            [
                'name' => 'Admin Vicas',
                'email' => 'admin@vicas.sn',
                'password' => Hash::make('vicas2025'),
                'role' => 'admin',
                'is_active' => true,
            ]
        ];

        $users = [];
        foreach ($usersData as $u) {
            $users[$u['email']] = User::create($u);
        }

        $admin = $users['admin@vicas.sn'];
        $commercial = $users['a.diop@vicas.sn'];

        // 3. Create Clients
        $clientsData = [
            ['nom' => 'ONAS', 'prenom' => 'Office National', 'email' => 'contact@onas.sn', 'telephone' => '+221 33 859 00 00', 'entreprise' => 'ONAS', 'adresse' => 'Dakar Fann, Sénégal'],
            ['nom' => 'Dakar', 'prenom' => 'Mairie Ville de', 'email' => 'dtu@dakar.sn', 'telephone' => '+221 33 849 00 00', 'entreprise' => 'Mairie de Dakar', 'adresse' => 'Hôtel de Ville, Plateau, Dakar'],
            ['nom' => 'ADM', 'prenom' => 'Agence Développement', 'email' => 'adm@adm.sn', 'telephone' => '+221 33 889 00 00', 'entreprise' => 'ADM', 'adresse' => 'Almadies, Dakar'],
            ['nom' => 'SONES', 'prenom' => 'Société Eaux', 'email' => 'sones@sones.sn', 'telephone' => '+221 33 839 00 00', 'entreprise' => 'SONES', 'adresse' => 'Hann, Dakar'],
            ['nom' => 'Thiès', 'prenom' => 'Conseil Régional', 'email' => 'crt@thies.sn', 'telephone' => '+221 33 951 00 00', 'entreprise' => 'Conseil Thiès', 'adresse' => 'Centre ville, Thiès'],
            ['nom' => 'AGEROUTE', 'prenom' => 'Agence de Gestion des Routes', 'email' => 'contact@ageroute.sn', 'telephone' => '+221 33 869 07 07', 'entreprise' => 'AGEROUTE', 'adresse' => 'Rue F, Point E, Dakar'],
        ];

        $clients = [];
        foreach ($clientsData as $c) {
            $c['created_by'] = $commercial->id;
            $clients[$c['nom']] = Client::create($c);
        }

        // 4. Create Contrats
        $contratsData = [
            ['reference' => 'CONT-2024-001', 'description' => 'Marché assainissement Pikine', 'montant' => 45000000.00, 'banque' => 'SGBS', 'date_debut' => '2024-11-01', 'date_fin' => '2025-03-15', 'statut' => 'en_cours', 'client_id' => $clients['ONAS']->id],
            ['reference' => 'CONT-2024-002', 'description' => 'Ouvrage d\'évacuation Guédiawaye', 'montant' => 62000000.00, 'banque' => 'CBAO', 'date_debut' => '2024-12-15', 'date_fin' => '2025-04-28', 'statut' => 'en_cours', 'client_id' => $clients['ONAS']->id],
            ['reference' => 'CONT-2025-001', 'description' => 'Curage collecteur Dakar Plateau', 'montant' => 18500000.00, 'banque' => 'BICIS', 'date_debut' => '2025-02-01', 'date_fin' => '2025-06-10', 'statut' => 'en_cours', 'client_id' => $clients['Dakar']->id],
            ['reference' => 'CONT-2025-002', 'description' => 'Chambre de visite Rufisque', 'montant' => 92000000.00, 'banque' => 'CBAO', 'date_debut' => '2025-01-10', 'date_fin' => '2025-05-20', 'statut' => 'termine', 'client_id' => $clients['ADM']->id],
            ['reference' => 'CONT-2025-003', 'description' => 'Extension réseau Mbao', 'montant' => 38000000.00, 'banque' => 'BNDA', 'date_debut' => '2025-03-05', 'date_fin' => '2025-07-30', 'statut' => 'en_cours', 'client_id' => $clients['SONES']->id],
            ['reference' => 'CONT-2025-004', 'description' => 'Réhabilitation ouvrage Thiès', 'montant' => 27000000.00, 'banque' => 'CBAO', 'date_debut' => '2025-02-20', 'date_fin' => '2025-08-15', 'statut' => 'en_cours', 'client_id' => $clients['Thiès']->id],
            ['reference' => 'S0717/23', 'description' => 'Services de surveillance et de maintenance des stations de pompage situées au KM 14 sur la route nationale N°1 (RN1) et au Canal 4 sur l\'avenue Cheikh Anta DIOP. Lot 1 KM 14 sur la RN1 ; Lot 2 Canal 4 sur Cheikh Anta DIOP.', 'montant' => 254620400.00, 'banque' => 'CBAO', 'date_debut' => '2024-10-01', 'date_fin' => '2025-10-01', 'statut' => 'en_cours', 'client_id' => $clients['AGEROUTE']->id],
        ];

        $contrats = [];
        foreach ($contratsData as $co) {
            $co['created_by'] = $commercial->id;
            $contrats[$co['reference']] = Contrat::create($co);
        }

        // 5. Create Chantiers
        $chantiersData = [
            [
                'nom' => 'Réseau EU Pikine',
                'description' => 'Pose de réseaux d\'eaux usées et branchements domiciliaires dans la zone de Pikine.',
                'localisation' => 'Pikine',
                'type_travaux' => 'Pose réseaux',
                'date_debut' => '2024-11-01',
                'date_fin_prevue' => '2025-03-15',
                'avancement' => 45,
                'statut' => 'bloque', // En retard / bloqué
                'contrat_id' => $contrats['CONT-2024-001']->id,
                'chef_chantier_id' => $users['i.diallo@vicas.sn']->id,
            ],
            [
                'nom' => 'Ouvrage évacuation Guédiawaye',
                'description' => 'Réalisation d\'un canal d\'évacuation des eaux pluviales en génie civil.',
                'localisation' => 'Guédiawaye',
                'type_travaux' => 'Génie civil',
                'date_debut' => '2024-12-15',
                'date_fin_prevue' => '2025-04-28',
                'avancement' => 60,
                'statut' => 'bloque', // Risque / bloqué
                'contrat_id' => $contrats['CONT-2024-002']->id,
                'chef_chantier_id' => $users['m.sow@vicas.sn']->id,
            ],
            [
                'nom' => 'Curage collecteur Plateau',
                'description' => 'Opérations de curage préventif et d\'entretien du grand collecteur de Dakar Plateau.',
                'localisation' => 'Dakar-Plateau',
                'type_travaux' => 'Curage',
                'date_debut' => '2025-02-01',
                'date_fin_prevue' => '2025-06-10',
                'avancement' => 78,
                'statut' => 'en_cours',
                'contrat_id' => $contrats['CONT-2025-001']->id,
                'chef_chantier_id' => $users['o.faye@vicas.sn']->id,
            ],
            [
                'nom' => 'Chambre de visite Rufisque',
                'description' => 'Construction de chambres de visite et regards d\'assainissement sur la voie publique.',
                'localisation' => 'Rufisque',
                'type_travaux' => 'Construction',
                'date_debut' => '2025-01-10',
                'date_fin_prevue' => '2025-05-20',
                'avancement' => 100,
                'statut' => 'termine',
                'contrat_id' => $contrats['CONT-2025-002']->id,
                'chef_chantier_id' => $users['i.diallo@vicas.sn']->id,
            ],
            [
                'nom' => 'Extension réseau Mbao',
                'description' => 'Extension du réseau de distribution d\'eau potable dans le secteur de Mbao.',
                'localisation' => 'Mbao',
                'type_travaux' => 'Pose réseaux',
                'date_debut' => '2025-03-05',
                'date_fin_prevue' => '2025-07-30',
                'avancement' => 33,
                'statut' => 'planifie',
                'contrat_id' => $contrats['CONT-2025-003']->id,
                'chef_chantier_id' => $users['i.diallo@vicas.sn']->id, // Pape Sarr est inactif, on l'attribue à Ibrahima
            ],
            [
                'nom' => 'Réhabilitation ouvrage Thiès',
                'description' => 'Travaux de réhabilitation et renforcement structurel d\'un ouvrage de franchissement.',
                'localisation' => 'Thiès',
                'type_travaux' => 'Réhabilitation',
                'date_debut' => '2025-02-20',
                'date_fin_prevue' => '2025-08-15',
                'avancement' => 55,
                'statut' => 'en_cours',
                'contrat_id' => $contrats['CONT-2025-004']->id,
                'chef_chantier_id' => $users['o.faye@vicas.sn']->id,
            ]
        ];

        $chantiers = [];
        foreach ($chantiersData as $ch) {
            $chefId = $ch['chef_chantier_id'];
            $chantier = Chantier::create($ch);
            $chantier->chefsChantier()->attach($chefId);
            $chantiers[$ch['nom']] = $chantier;
        }

        // 6. Create Avancements (logs d'avancement)
        foreach ($chantiers as $nom => $chan) {
            Avancement::create([
                'pourcentage' => intval($chan->avancement / 2),
                'commentaire' => 'Initialisation du chantier et phase de terrassement.',
                'chantier_id' => $chan->id,
                'updated_by' => $chan->chef_chantier_id,
                'created_at' => Carbon::parse($chan->date_debut)->addDays(10),
            ]);

            Avancement::create([
                'pourcentage' => $chan->avancement,
                'commentaire' => 'Avancement conforme au planning de travaux.',
                'chantier_id' => $chan->id,
                'updated_by' => $chan->chef_chantier_id,
                'created_at' => Carbon::now()->subDays(2),
            ]);
        }

        // 7. Create Blocages
        Blocage::create([
            'titre' => 'Retard livraison tuyaux DN 400',
            'description' => 'La livraison des conduites en PVC de diamètre 400 par le fournisseur local a pris du retard, bloquant la pose sur la section Nord.',
            'statut' => 'ouvert',
            'chantier_id' => $chantiers['Réseau EU Pikine']->id,
            'signale_par' => $users['i.diallo@vicas.sn']->id,
        ]);

        Blocage::create([
            'titre' => 'Inondation fouille suite fortes pluies',
            'description' => 'Les intempéries exceptionnelles ont inondé l\'excavation principale. Pompage en cours mais coulage béton suspendu.',
            'statut' => 'en_cours',
            'chantier_id' => $chantiers['Ouvrage évacuation Guédiawaye']->id,
            'signale_par' => $users['m.sow@vicas.sn']->id,
        ]);

        // 8. Create Photos (Avant / Après / Pendant)
        // Pikine
        Photo::create([
            'url' => 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=600&auto=format&fit=crop',
            'legende' => 'État initial de la rue avant terrassement',
            'type' => 'avant',
            'chantier_id' => $chantiers['Réseau EU Pikine']->id,
            'uploaded_by' => $users['i.diallo@vicas.sn']->id,
        ]);
        Photo::create([
            'url' => 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop',
            'legende' => 'Pose des premières canalisations PVC',
            'type' => 'pendant',
            'chantier_id' => $chantiers['Réseau EU Pikine']->id,
            'uploaded_by' => $users['i.diallo@vicas.sn']->id,
        ]);

        // Rufisque (Terminé, a un "après")
        Photo::create([
            'url' => 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?q=80&w=600&auto=format&fit=crop',
            'legende' => 'Fouille pour regard de visite',
            'type' => 'avant',
            'chantier_id' => $chantiers['Chambre de visite Rufisque']->id,
            'uploaded_by' => $users['i.diallo@vicas.sn']->id,
        ]);
        Photo::create([
            'url' => 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?q=80&w=600&auto=format&fit=crop',
            'legende' => 'Ouvrage béton achevé et nivelé',
            'type' => 'apres',
            'chantier_id' => $chantiers['Chambre de visite Rufisque']->id,
            'uploaded_by' => $users['i.diallo@vicas.sn']->id,
        ]);

        // 9. Create Notifications
        $directionUser = $users['c.ndiaye@vicas.sn'];

        Notification::create([
            'titre' => 'Dépassement délai — Réseau EU Pikine',
            'message' => 'Le chantier de Pikine a dépassé la date prévisionnelle de fin (' . Carbon::parse('2025-03-15')->format('d/m/Y') . ') sans être terminé.',
            'lu' => false,
            'type' => 'retard',
            'user_id' => $directionUser->id,
        ]);

        Notification::create([
            'titre' => 'Blocage technique — Ouvrage Guédiawaye',
            'message' => 'Le chef de chantier Mariama Sow a signalé un blocage critique : Inondation de la fouille principale.',
            'lu' => false,
            'type' => 'blocage',
            'user_id' => $directionUser->id,
        ]);

        Notification::create([
            'titre' => 'Nouveau rapport d\'avancement soumis',
            'message' => 'Ousmane Faye a mis à jour l\'avancement du chantier Curage Plateau à 78%.',
            'lu' => true,
            'type' => 'avancement',
            'user_id' => $directionUser->id,
        ]);
    }
}
