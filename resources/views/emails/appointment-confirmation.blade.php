<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Confirmation de Rendez-vous</title>
</head>
<body>
<h2>Confirmation de votre rendez-vous médical</h2>

<p>Bonjour {{ $rendezVous->patient->prenom }},</p>

<p>Votre rendez-vous a été confirmé avec succès.</p>

<h3>Détails du rendez-vous :</h3>
<ul>
    <li><strong>Médecin :</strong> Dr. {{ $rendezVous->medecin->user->prenom }} {{ $rendezVous->medecin->user->nom }}</li>
    <li><strong>Spécialité :</strong> {{ $rendezVous->medecin->specialite->nom }}</li>
    <li><strong>Date :</strong> {{ $rendezVous->date_rdv }}</li>
    <li><strong>Heure :</strong> {{ $rendezVous->heure_rdv }}</li>
    <li><strong>Lieu :</strong> {{ $rendezVous->medecin->adresse_cabinet }}, {{ $rendezVous->medecin->ville }}</li>
</ul>

<p>Merci de votre confiance,<br>L'équipe MediPlatform</p>
</body>
</html>
