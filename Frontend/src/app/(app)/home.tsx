import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/authContext';
import React, { useMemo, useState } from 'react';

type ApplicationStatus = 'upload' | 'processing' | 'result';

const Home = () => {
  const { isCheckingSession, session, user } = useAuth();
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [status, setStatus] = useState<ApplicationStatus>('upload');
  const [score, setScore] = useState<number | null>(null);

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  function handleWebFiles(event: unknown) {
    const target = (event as { target?: { files?: FileList | null } }).target;
    const files = Array.from(target?.files ?? []);

    setSelectedFiles(files.map((file) => file.name));
    setScore(null);
    setStatus('upload');
  }

  function handleNativePlaceholderUpload() {
    setSelectedFiles(['sample-bank-statement.pdf']);
    setScore(null);
    setStatus('upload');
  }

  function handleSubmit() {
    if (selectedFiles.length === 0 || status === 'processing') {
      return;
    }

    setStatus('processing');
    setScore(null);

    setTimeout(() => {
      const baseScore = 650;
      const documentBonus = Math.min(selectedFiles.length * 25, 75);
      setScore(baseScore + documentBonus);
      setStatus('result');
    }, 1800);
  }

  const isEligible = useMemo(() => score !== null && score >= 680, [score]);

  if (isCheckingSession) {
    return (
      <View style={styles.centeredPage}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.shell}>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>Mortgage Loan Approver</Text>
            <Text style={styles.title}>Upload bank statements</Text>
            <Text style={styles.subtitle}>
              Submit bank statement documents so the OCR pipeline can extract cash-flow data and calculate a preliminary eligibility score.
            </Text>
          </View>

          <Pressable style={styles.secondaryButton} onPress={handleSignOut}>
            <Text style={styles.secondaryButtonText}>Sign out</Text>
          </Pressable>
        </View>

        <View style={styles.panel}>
          {status === 'upload' && (
            <>
              <Text style={styles.sectionTitle}>Statement documents</Text>
              <Text style={styles.sectionCopy}>
                Upload PDF or image files for this first infrastructure pass. Data quality checks, fraud screening, and document relevance validation will come later.
              </Text>

              <View style={styles.uploadBox}>
                <Text style={styles.uploadTitle}>Choose files to review</Text>
                <Text style={styles.uploadCopy}>Accepted for now: PDF, PNG, JPG, or JPEG bank statements.</Text>

                {Platform.OS === 'web' ? (
                  React.createElement('input', {
                    className: 'statement-file-input',
                    type: 'file',
                    multiple: true,
                    accept: '.pdf,image/png,image/jpeg',
                    onChange: handleWebFiles,
                  })
                ) : (
                  <Pressable style={styles.secondaryButton} onPress={handleNativePlaceholderUpload}>
                    <Text style={styles.secondaryButtonText}>Use sample statement</Text>
                  </Pressable>
                )}
              </View>

              {selectedFiles.length > 0 && (
                <View style={styles.fileList}>
                  {selectedFiles.map((fileName) => (
                    <View style={styles.fileRow} key={fileName}>
                      <Text style={styles.fileName}>{fileName}</Text>
                      <Text style={styles.fileStatus}>Ready</Text>
                    </View>
                  ))}
                </View>
              )}

              <Pressable
                style={[styles.primaryButton, selectedFiles.length === 0 && styles.disabledButton]}
                onPress={handleSubmit}
                disabled={selectedFiles.length === 0}
              >
                <Text style={styles.primaryButtonText}>Submit application</Text>
              </Pressable>
            </>
          )}

          {status === 'processing' && (
            <View style={styles.processing}>
              <ActivityIndicator size="large" />
              <Text style={styles.sectionTitle}>Processing statements</Text>
              <Text style={styles.sectionCopy}>
                OCR extraction and scoring are running. This screen will move to the result when the pipeline completes.
              </Text>
            </View>
          )}

          {status === 'result' && score !== null && (
            <View style={styles.result}>
              <Text style={styles.sectionTitle}>Preliminary result</Text>
              <View style={[styles.scoreBadge, isEligible ? styles.eligibleBadge : styles.reviewBadge]}>
                <Text style={styles.scoreValue}>{score}</Text>
                <Text style={styles.scoreLabel}>{isEligible ? 'Eligible' : 'Needs review'}</Text>
              </View>
              <Text style={styles.sectionCopy}>
                This score is a temporary placeholder while the upload, OCR, database ingestion, and result flow are being built.
              </Text>
              <View style={styles.resultMeta}>
                <Text style={styles.metaLabel}>Applicant</Text>
                <Text style={styles.metaValue}>{user?.email ?? 'Signed-in user'}</Text>
                <Text style={styles.metaLabel}>Documents processed</Text>
                <Text style={styles.metaValue}>{selectedFiles.length}</Text>
              </View>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => {
                  setSelectedFiles([]);
                  setScore(null);
                  setStatus('upload');
                }}
              >
                <Text style={styles.secondaryButtonText}>Start another application</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  page: {
    minHeight: '100%',
    paddingVertical: 48,
    paddingHorizontal: 20,
    backgroundColor: '#f5f7fb',
  },
  centeredPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fb',
  },
  shell: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: 24,
  },
  header: {
    gap: 20,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  kicker: {
    color: '#29527a',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  title: {
    color: '#14213d',
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 48,
  },
  subtitle: {
    maxWidth: 720,
    color: '#526070',
    fontSize: 17,
    lineHeight: 26,
    marginTop: 14,
  },
  panel: {
    backgroundColor: '#ffffff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    boxShadow: '0 12px 24px rgba(15, 23, 42, 0.08)',
    padding: 28,
    gap: 20,
  },
  sectionTitle: {
    color: '#14213d',
    fontSize: 24,
    fontWeight: '800',
  },
  sectionCopy: {
    color: '#526070',
    fontSize: 16,
    lineHeight: 24,
  },
  uploadBox: {
    borderColor: '#b9c8d8',
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 2,
    gap: 12,
    padding: 24,
  },
  uploadTitle: {
    color: '#1f2a44',
    fontSize: 18,
    fontWeight: '700',
  },
  uploadCopy: {
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
  },
  fileList: {
    gap: 10,
  },
  fileRow: {
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fileName: {
    color: '#1f2937',
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  fileStatus: {
    color: '#0f766e',
    fontSize: 13,
    fontWeight: '700',
  },
  primaryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#1f6feb',
    borderRadius: 6,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderColor: '#b9c8d8',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  secondaryButtonText: {
    color: '#27496d',
    fontSize: 14,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.45,
  },
  processing: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 32,
  },
  result: {
    gap: 20,
  },
  scoreBadge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 22,
    paddingVertical: 16,
  },
  eligibleBadge: {
    backgroundColor: '#dcfce7',
  },
  reviewBadge: {
    backgroundColor: '#fff7ed',
  },
  scoreValue: {
    color: '#111827',
    fontSize: 38,
    fontWeight: '900',
  },
  scoreLabel: {
    color: '#344054',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  resultMeta: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  metaLabel: {
    color: '#667085',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6,
    textTransform: 'uppercase',
  },
  metaValue: {
    color: '#1f2937',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default Home;
