const messages={
 INVALID_SOLO_HUMAN_DECK:['Le deck sélectionné n’est plus valide ou contient des cartes non possédées.','Ouvrez Collection pour le vérifier, puis sélectionnez-le à nouveau.'],
 SOLO_OPPONENT_UNAVAILABLE:['Cet adversaire n’est pas disponible à la difficulté choisie.','Choisissez Rohen ou modifiez la difficulté dans Paramètres.'],
 SOLO_AVATAR_RUNTIME_UNAVAILABLE:['L’avatar de votre deck n’est pas encore pris en charge en partie.','Choisissez un deck avec un avatar disponible. Votre deck est conservé.'],
 SOLO_SESSION_NOT_FOUND:['La préparation de cette partie est introuvable dans cet onglet.','Retournez à la préparation et utilisez JOUER.'],
 STALE_SOLO_SESSION:['Cette préparation a déjà été ouverte ou le profil actif a changé.','Retournez à la préparation pour lancer une nouvelle partie.'],
 STALE_SOLO_INPUTS:['Le deck ou les règles ont changé depuis la préparation.','Vérifiez vos choix dans la préparation, puis relancez.'],
 SOLO_PROFILE_CHANGED_DURING_START:['Le profil actif a changé pendant le lancement.','Revenez à la préparation avec le profil souhaité.'],
 SOLO_DECK_CHANGED_DURING_START:['Le deck a changé pendant le lancement.','Vérifiez et sélectionnez à nouveau votre deck.'],
 STALE_SOLO_SELECTION:['La sélection a changé pendant le lancement.','Sélectionnez à nouveau votre deck et votre adversaire.'],
 STALE_SOLO_PROFILE:['Le profil actif a changé pendant le lancement.','Revenez à la préparation avec le profil souhaité.'],
 STALE_STATE:['Les données du profil ont changé pendant le lancement.','Revenez à la préparation pour reprendre les choix actuels.'],
 SOLO_SOURCE_UNAVAILABLE:['Les données nécessaires à la partie n’ont pas pu être chargées.','Vérifiez que le serveur local fonctionne, puis relancez depuis la préparation.']
};
export function soloLaunchFailure(error,stage='launch'){
 const code=String(error?.code||error?.message||'UNEXPECTED_SOLO_ERROR'),known=messages[code];return{code,stage,unexpected:!known,message:(known||['Une erreur inattendue empêche le lancement de cette partie.','Retournez à la préparation et conservez ce signalement pour le diagnostic.']).join(' '),error:String(error),stack:error?.stack||null};
}
export function recordSoloLaunchFailure(error,stage){const failure=soloLaunchFailure(error,stage);window.SoloLaunchDiagnostic=failure;console.error('Solo launch failed',JSON.stringify(failure));return failure;}
