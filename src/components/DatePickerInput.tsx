import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { CalendarDays } from 'lucide-react-native';

interface Props {
  value: string;           // YYYY-MM-DD or ''
  onChange: (v: string) => void;
  placeholder: string;
  style?: object;
}

function toISO(d: Date): string {
  const y  = d.getFullYear();
  const m  = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function parseLocal(s: string): Date {
  // Parse YYYY-MM-DD as local midnight (not UTC)
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function DatePickerInput({ value, onChange, placeholder, style }: Props) {
  const [show, setShow] = useState(false);

  const date = value ? parseLocal(value) : new Date();

  const handleChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShow(false);
    if (_event.type !== 'dismissed' && selected) onChange(toISO(selected));
  };

  return (
    <View style={style}>
      <Pressable style={styles.field} onPress={() => setShow((s) => !s)}>
        <CalendarDays size={15} color={value ? '#152A24' : '#9CA3AF'} />
        <Text style={value ? styles.value : styles.placeholder}>
          {value || placeholder}
        </Text>
      </Pressable>

      {show && Platform.OS === 'android' && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleChange}
        />
      )}

      {show && Platform.OS === 'ios' && (
        <>
          <DateTimePicker
            value={date}
            mode="date"
            display="spinner"
            onChange={handleChange}
            style={{ height: 120 }}
          />
          <Pressable onPress={() => setShow(false)} style={styles.doneBtn}>
            <Text style={styles.doneTxt}>Done</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  value:       { fontSize: 14, color: '#152A24', flex: 1 },
  placeholder: { fontSize: 14, color: '#9CA3AF', flex: 1 },
  doneBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16, paddingVertical: 6,
    backgroundColor: '#152A24', borderRadius: 8, marginTop: 4,
  },
  doneTxt: { fontSize: 13, fontWeight: '700', color: '#BCE955' },
});
