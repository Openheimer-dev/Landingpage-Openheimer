const save = async (input: unknown) => {
  (window as unknown as { fixtureActions: unknown[] }).fixtureActions ??= [];
  (window as unknown as { fixtureActions: unknown[] }).fixtureActions.push(
    input,
  );
  return { success: true };
};
export const createOrderAction = save,
  createAppointmentAction = save,
  updateOrderStatusAction = save,
  updateAppointmentStatusAction = save,
  saveSaasCatalogAction = save;

export const saveSaasVariantAction=save;

export const saveSaasSettingsAction=save;

export const saveSaasPersonAction=save;
export const saveAutomationSettings=save,saveBusinessHours=save,saveProfessionalShift=save,saveScheduleBlock=save,saveFinancialEntry=save,setFinancialEntryStatus=save,saveMarketingConsent=save,addToWaitlist=save,offerWaitlist=save,confirmWaitlist=save,cancelWaitlist=save,saveOperationalReport=save;

export const getPushPreferences=async()=>({enabled:false,publicKey:"",morning:false,evening:false});
export const savePushPreferences=save,disablePushPreferences=save;
export const markSaasNotificationReadAction=save,setSaasNotificationPreferenceAction=save;
