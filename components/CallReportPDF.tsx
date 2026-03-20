"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 11, fontFamily: "Helvetica" },
  title: { fontSize: 18, marginBottom: 12 },
  meta: { marginBottom: 8, color: "#444" },
  row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#eee", paddingVertical: 4 },
  cell: { flex: 1 },
  tip: { marginTop: 6, padding: 8, backgroundColor: "#f5f5f5" },
});

export function buildCallReportDoc(props: {
  agentName: string;
  date: string;
  score: number;
  summary: string;
  rows: { q: string; asked: string; conf: string }[];
  tips: string[];
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>CallIQ — Call Analysis</Text>
        <Text style={styles.meta}>Rep: {props.agentName}</Text>
        <Text style={styles.meta}>Date: {props.date}</Text>
        <Text style={styles.meta}>Overall score: {props.score}%</Text>
        <Text style={{ marginTop: 12, marginBottom: 6, fontWeight: "bold" }}>Summary</Text>
        <Text>{props.summary}</Text>
        <Text style={{ marginTop: 16, marginBottom: 6, fontWeight: "bold" }}>Questions</Text>
        <View style={styles.row}>
          <Text style={[styles.cell, { fontWeight: "bold" }]}>Question</Text>
          <Text style={[styles.cell, { fontWeight: "bold" }]}>Asked</Text>
          <Text style={[styles.cell, { fontWeight: "bold" }]}>Conf.</Text>
        </View>
        {props.rows.map((r, i) => (
          <View key={i} style={styles.row}>
            <Text style={styles.cell}>{r.q}</Text>
            <Text style={styles.cell}>{r.asked}</Text>
            <Text style={styles.cell}>{r.conf}</Text>
          </View>
        ))}
        <Text style={{ marginTop: 16, marginBottom: 6, fontWeight: "bold" }}>Coaching tips</Text>
        {props.tips.map((t, i) => (
          <Text key={i} style={styles.tip}>
            • {t}
          </Text>
        ))}
      </Page>
    </Document>
  );
}

export async function downloadCallReportPdf(
  props: Parameters<typeof buildCallReportDoc>[0],
  fileName: string
) {
  const blob = await pdf(buildCallReportDoc(props)).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
