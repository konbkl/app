import { t } from '../i18n';
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../store';
import { theme } from '../theme';
import { Header, Button } from '../ui';
import { sendReport } from '../logger';

export default function ReportScreen({ navigation }) {
  const { user } = useApp();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (text.trim().length < 5) { Alert.alert(t('Please add a bit more detail'), t('Please tell us what the problem is.')); return; }
    setBusy(true);
    await sendReport({ kind: 'report', note: text.trim(), userEmail: user ? user.email : '' });
    setBusy(false);
    Alert.alert(t('Thank you!'), t('Your problem has been sent to our team.'), [{ text: t('OK'), onPress: () => navigation.goBack() }]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Header title={t('Problem report')} onBack={() => navigation.goBack()} />
      <View style={{ padding: 16 }}>
        <Text style={styles.label}>Kya problem aa rahi hai?</Text>
        <TextInput
          style={styles.input}
          multiline
          placeholder="Jaise: payment ke baad order nahi dikha..."
          placeholderTextColor={theme.muted}
          value={text}
          onChangeText={setText}
          maxLength={800}
        />
        <Text style={styles.hint}>Aapka device aur app ki jaankari apne aap bheji jayegi. Password kabhi nahi bheja jata.</Text>
        <Button title={busy ? 'Sending...' : 'Send report'} icon="send-outline" onPress={send} disabled={busy} style={{ marginTop: 16 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  label: { color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 10 },
  input: { minHeight: 140, backgroundColor: theme.surface, borderRadius: 14, padding: 14, color: theme.text, borderWidth: 1, borderColor: theme.border, textAlignVertical: 'top', fontSize: 15 },
  hint: { color: theme.muted, fontSize: 12, marginTop: 10, lineHeight: 17 }
});
