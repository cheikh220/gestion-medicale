<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Justificatif de Rendez-vous Médical</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; }
        .header { text-align: center; margin-bottom: 30px; }
        .section { margin-bottom: 20px; }
        .label { font-weight: bold; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; }
    </style>
</head>
<body>
<div class="header">
    <h1>Justificatif de Rendez-vous Médical</h1>
    <p>Numéro de référence: {{ $justificatif->numero_reference ?? 'JUST-' . time() }}</p>
</div>

<div class="section">
    <h2>Informations Patient</h2>
    <p><span class="label">Nom:</span> {{ $rendezVous->patient->nom }} {{ $rendezVous->patient->prenom }}</p>
    <p><span class="label">Email:</span> {{ $rendezVous->patient->email }}</p>
    <p><span class="label">Téléphone:</span> {{ $rendezVous->patient->telephone ?? 'Non renseigné' }}</p>
</div>

<div class="section">
    <h2>Informations Médecin</h2>
    <p><span class="label">Docteur:</span> Dr. {{ $rendezVous->medecin->user->nom }} {{ $rendezVous->medecin->user->prenom }}</p>
    <p><span class="label">Spécialité:</span> {{ $rendezVous->medecin->specialite->nom }}</p>
    <p><span class="label">Cabinet:</span> {{ $rendezVous->medecin->adresse_cabinet }}, {{ $rendezVous->medecin->ville }}</p>
</div>

<div class="section">
    <h2>Détails du Rendez-vous</h2>
    <p><span class="label">Date:</span> {{ $rendezVous->date_rdv->format('d/m/Y') }}</p>
    <p><span class="label">Heure:</span> {{ $rendezVous->heure_rdv }}</p>
    <p><span class="label">Statut:</span> {{ ucfirst($rendezVous->statut) }}</p>
    <p><span class="label">Motif:</span> {{ $rendezVous->motif ?? 'Non spécifié' }}</p>
</div>

@if($rendezVous->statut_paiement === 'paye')
    <div class="section">
        <h2>Informations Paiement</h2>
        <p><span class="label">Montant:</span> {{ $rendezVous->montant }} €</p>
        <p><span class="label">Mode de paiement:</span> {{ ucfirst(str_replace('_', ' ', $rendezVous->mode_paiement)) }}</p>
        <p><span class="label">Statut paiement:</span> {{ ucfirst($rendezVous->statut_paiement) }}</p>
        @if($rendezVous->reference_paiement)
            <p><span class="label">Référence:</span> {{ $rendezVous->reference_paiement }}</p>
        @endif
    </div>
@endif

<div class="footer">
    <p>Document généré le {{ now()->format('d/m/Y à H:i') }}</p>
    <p>Ce justificatif est valable comme preuve de rendez-vous médical</p>
</div>
</body>
</html>
