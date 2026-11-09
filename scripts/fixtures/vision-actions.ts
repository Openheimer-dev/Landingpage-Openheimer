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
