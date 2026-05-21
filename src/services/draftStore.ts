import AsyncStorage from '@react-native-async-storage/async-storage';

const draftKey = (cellId: string) => `cell-report-draft-${cellId}`;

export async function saveCellReportDraft(
  cellId: string,
  draft:  object,
): Promise<void> {
  await AsyncStorage.setItem(draftKey(cellId), JSON.stringify(draft));
}

export async function loadCellReportDraft(
  cellId: string,
): Promise<object | null> {
  const raw = await AsyncStorage.getItem(draftKey(cellId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as object;
  } catch {
    return null;
  }
}

export async function clearCellReportDraft(cellId: string): Promise<void> {
  await AsyncStorage.removeItem(draftKey(cellId));
}
