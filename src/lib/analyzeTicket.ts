import type {
  IntakeFormData,
  AnalysisResult,
  Flag,
  ClarificationQuestion,
  DuplicateWarning,
} from '../types';
import type { MockTicket } from '../types';

function cq(id: string, question: string): ClarificationQuestion {
  return { id, question, answer: '' };
}

function computeCompleteness(form: IntakeFormData, analysis: Partial<AnalysisResult>): number {
  let score = 0;
  if (form.company) score += 15;
  if (form.requesterName) score += 15;
  if (form.requesterEmail) score += 15;
  if (form.description && form.description.split(' ').length > 5) score += 15;
  if (analysis.category && analysis.category !== 'Needs Review') score += 10;
  if (analysis.priority) score += 10;
  if (analysis.impact) score += 10;
  if (analysis.affectedUserOrDevice) score += 10;
  return Math.min(score, 100);
}

export function analyzeTicket(
  form: IntakeFormData,
  existingTickets: MockTicket[]
): AnalysisResult {
  const text = (form.description || '').toLowerCase();

  // ── DUPLICATE CHECK ──────────────────────────────────────────────────────
  let duplicateWarning: DuplicateWarning | null = null;

  if ((text.includes('printer') || text.includes('print')) &&
      (text.includes('3rd') || text.includes('third') || text.includes('jam') || text.includes('floor'))) {
    const t = existingTickets.find(t => t.id === 'TCK-1042');
    if (t) duplicateWarning = { ticketId: t.id, title: t.title, status: t.status, reportedAt: t.reportedAt, similarity: 'Same location and symptom: 3rd floor printer jam' };
  }
  if ((text.includes('backup') || text.includes('veeam')) && (text.includes('file server') || text.includes('server'))) {
    const t = existingTickets.find(t => t.id === 'TCK-1038');
    if (t) duplicateWarning = { ticketId: t.id, title: t.title, status: t.status, reportedAt: t.reportedAt, similarity: 'Same symptom: backup failure on file server' };
  }
  if ((text.includes('c drive') || text.includes('free space') || text.includes('c:')) && text.includes('server')) {
    const t = existingTickets.find(t => t.id === 'TCK-1029');
    if (t) duplicateWarning = { ticketId: t.id, title: t.title, status: t.status, reportedAt: t.reportedAt, similarity: 'Same alert: Server C drive low space' };
  }
  if ((text.includes('outlook') || text.includes('email')) && text.includes('password') && !text.includes('suspicious') && !text.includes('phish')) {
    const t = existingTickets.find(t => t.id === 'TCK-1024');
    if (t && t.status === 'Resolved') duplicateWarning = { ticketId: t.id, title: t.title, status: t.status, reportedAt: t.reportedAt, similarity: 'Similar Outlook authentication issue (resolved)' };
  }

  const completenessBefore = computeCompleteness(form, {});

  // ── SECURITY (must run BEFORE email/password rules) ─────────────────────
  if (text.includes('suspicious') || text.includes('phish') || text.includes('malware') ||
      text.includes('ransomware') || text.includes('breach') || text.includes('clicked a') ||
      text.includes('virus') || (text.includes('suspicious') && text.includes('link'))) {
    const result: AnalysisResult = {
      summary: 'User may have interacted with a malicious link or phishing attempt and entered credentials. Immediate security review required.',
      category: 'Security',
      priority: 'Critical',
      impact: 'Potential credential compromise — one user affected, possible broader impact if credentials reused.',
      affectedUserOrDevice: form.requesterName || 'Requester (device unknown)',
      confidence: 'High',
      explanations: {
        summary: 'Description contains phishing/security incident indicators: suspicious link + credential entry.',
        category: 'Security rule triggered before email/password rules. Phishing pattern detected.',
        priority: 'Critical: credential compromise can lead to account takeover, data breach, or ransomware.',
        impact: 'At minimum one user credential may be compromised. Scope unknown until investigation.',
      },
      missingFields: ['Exact time of click', 'Which credentials entered', 'Whether email was forwarded'],
      clarificationQuestions: [
        cq('sec-1', 'Approximately when did you click the link?'),
        cq('sec-2', 'Which credentials did you enter (email, VPN, banking)?'),
        cq('sec-3', 'Did you download any attachments or files from the link?'),
        cq('sec-4', 'Did you forward the email to anyone else?'),
        cq('sec-5', 'Have you noticed any unusual activity since clicking?'),
      ],
      duplicateWarning,
      flags: ['Human Review Required', 'Security Alert', 'Ready for Triage'],
      completenessBefore,
      completenessAfter: 85,
      slaRisk: 'High',
      suggestedNextAction: 'URGENT: Notify security team immediately. Do not wait for additional clarification. Isolate device if possible.',
    };
    return result;
  }

  // ── ACCESS REQUEST ───────────────────────────────────────────────────────
  if (text.includes('access') && (text.includes('give') || text.includes('grant') || text.includes('permission') || text.includes('folder') || text.includes('share') || text.includes('sarah') || text.includes('finance'))) {
    return {
      summary: 'Access provisioning request: user is requesting folder/resource access for a named individual.',
      category: 'Access',
      priority: 'Medium',
      impact: 'One user blocked from required resource. Productivity impact until resolved.',
      affectedUserOrDevice: 'Mentioned user (name from description)',
      confidence: 'High',
      explanations: {
        summary: 'Description matches access provisioning pattern: granting a named user access to a resource.',
        category: 'Access rule: request to give/grant permissions to a person or resource.',
        priority: 'Medium: not an emergency, but creates productivity gap.',
        impact: 'Single user blocked. Business impact depends on folder sensitivity.',
      },
      missingFields: ['Approver name', 'Exact folder/resource path', 'Permission level', 'Temporary or permanent'],
      clarificationQuestions: [
        cq('acc-1', 'Who is the manager or approver authorizing this access?'),
        cq('acc-2', 'What is the exact folder path or resource name?'),
        cq('acc-3', 'What permission level is needed (read, read/write, full control)?'),
        cq('acc-4', 'Is this access temporary or permanent? If temporary, what is the end date?'),
        cq('acc-5', 'What is the business reason for this access?'),
      ],
      duplicateWarning,
      flags: ['Human Review Required', 'Missing Info'],
      completenessBefore,
      completenessAfter: 70,
      slaRisk: 'Low',
      suggestedNextAction: 'Collect approver confirmation before provisioning. AI cannot approve access changes.',
    };
  }

  // ── BACKUP ───────────────────────────────────────────────────────────────
  if (text.includes('backup') || text.includes('veeam') || text.includes('restore')) {
    return {
      summary: 'Backup job failure reported for a file server. Data protection may be at risk until resolved.',
      category: 'Backup',
      priority: 'High',
      impact: 'Data protection gap — if backup continues to fail, recent changes may not be recoverable.',
      affectedUserOrDevice: 'File server (name unknown)',
      confidence: 'Medium',
      explanations: {
        summary: 'Backup failure detected from description. Escalated to High due to data risk.',
        category: 'Backup keyword matched.',
        priority: 'High: failed backups create unacceptable data loss risk.',
        impact: 'Every hour without backup increases unrecoverable data window.',
      },
      missingFields: ['Server name', 'Error code or message', 'Last successful backup'],
      clarificationQuestions: [
        cq('bak-1', 'What is the name of the server where backup failed?'),
        cq('bak-2', 'Is this the first failure or has it happened before?'),
        cq('bak-3', 'What error code or message was shown?'),
        cq('bak-4', 'When did the last successful backup complete?'),
      ],
      duplicateWarning,
      flags: (['Missing Info', 'SLA Risk', duplicateWarning ? 'Possible Duplicate' : 'Ready for Triage'] as Flag[]).filter(Boolean) as Flag[],
      completenessBefore,
      completenessAfter: 65,
      slaRisk: 'High',
      suggestedNextAction: 'Gather server name and error code, then route to backup team immediately.',
    };
  }

  // ── SERVER / MANAGED SERVICE ALERT ───────────────────────────────────────
  if ((text.includes('c drive') || text.includes('free space') || text.includes('disk space') || text.includes('below 5') || text.includes('c:')) ||
      (text.includes('server') && (text.includes('space') || text.includes('disk') || text.includes('cpu') || text.includes('memory') || text.includes('performance')))) {
    return {
      summary: 'Server C drive disk space is critically low (below 5%). Immediate cleanup or expansion required to prevent service disruption.',
      category: 'Server',
      priority: 'High',
      impact: 'Server may stop accepting writes or crash if disk fills. Could affect all services on this server.',
      affectedUserOrDevice: 'Server (C drive)',
      confidence: 'High',
      explanations: {
        summary: 'Disk space threshold alert detected. Below 5% is a critical threshold for server stability.',
        category: 'Server keyword + disk space pattern matched.',
        priority: 'High: servers with <5% disk space are at risk of OS failure or application errors.',
        impact: 'All users and services dependent on this server face disruption risk.',
      },
      missingFields: ['Server hostname', 'Current free space in GB'],
      clarificationQuestions: [
        cq('srv-1', 'What is the hostname or IP of the affected server?'),
        cq('srv-2', 'What is the exact free space remaining (in GB)?'),
      ],
      duplicateWarning,
      flags: (['SLA Risk', duplicateWarning ? 'Possible Duplicate' : 'Ready for Triage'] as Flag[]).filter(Boolean) as Flag[],
      completenessBefore,
      completenessAfter: 80,
      slaRisk: 'High',
      suggestedNextAction: 'Alert server team immediately. Check TCK-1029 for possible duplicate.',
    };
  }

  // ── EMAIL / OUTLOOK ─────────────────────────────────────────────────────
  if (text.includes('outlook') || text.includes('email') || text.includes('mail') || text.includes('password') || text.includes('authentication')) {
    return {
      summary: "User's Outlook client is repeatedly prompting for password, preventing email send/receive on their laptop.",
      category: 'Email',
      priority: 'Medium',
      impact: 'Single user unable to send or receive email. Productivity impacted.',
      affectedUserOrDevice: form.requesterName ? `${form.requesterName}'s laptop` : "Requester's laptop",
      confidence: 'High',
      explanations: {
        summary: 'Clear description: Outlook prompting for password + cannot send email. Summary directly reflects reported symptoms.',
        category: 'Outlook + email keywords matched Email category. No security indicators present.',
        priority: 'Medium: single user affected, no data loss risk, service still partially functional.',
        impact: 'One user affected based on "my laptop" phrasing.',
      },
      missingFields: [],
      clarificationQuestions: [
        cq('em-1', 'Is this happening on a specific network (office vs. home)?'),
        cq('em-2', 'When did this issue start?'),
      ],
      duplicateWarning,
      flags: ([duplicateWarning ? 'Possible Duplicate' : 'Ready for Triage'] as Flag[]).filter(Boolean) as Flag[],
      completenessBefore,
      completenessAfter: 90,
      slaRisk: 'Low',
      suggestedNextAction: 'Route to messaging support. Check TCK-1024 for similar resolved case.',
    };
  }

  // ── NETWORK ─────────────────────────────────────────────────────────────
  if (text.includes('vpn') || text.includes('network') || text.includes('internet') || text.includes('wifi') || text.includes('connectivity') || text.includes('router') || text.includes('switch')) {
    return {
      summary: 'Network connectivity issue reported. User unable to access network resources.',
      category: 'Network',
      priority: 'High',
      impact: 'User or team unable to access network resources. Productivity fully or partially blocked.',
      affectedUserOrDevice: 'Network infrastructure / user device',
      confidence: 'Medium',
      explanations: {
        summary: 'Network-related keywords detected. Generalized summary pending more detail.',
        category: 'Network/VPN keywords matched.',
        priority: 'High: connectivity issues often affect multiple users or block work entirely.',
        impact: 'Scope unknown — could be one user or entire site.',
      },
      missingFields: ['Whether one user or multiple affected', 'Specific error message', 'Location or device'],
      clarificationQuestions: [
        cq('net-1', 'Is this affecting only you or multiple users?'),
        cq('net-2', 'Are you in the office or working remotely?'),
        cq('net-3', 'What error message are you seeing, if any?'),
      ],
      duplicateWarning,
      flags: ['Missing Info', 'Needs Review'],
      completenessBefore,
      completenessAfter: 70,
      slaRisk: 'Medium',
      suggestedNextAction: 'Gather scope (one vs. many users) before routing to network team.',
    };
  }

  // ── PRINTER / HARDWARE ───────────────────────────────────────────────────
  if (text.includes('printer') || text.includes('print') || text.includes('scanner') || text.includes('keyboard') || text.includes('monitor') || text.includes('laptop') || text.includes('hardware')) {
    const isPrinterDuplicate = duplicateWarning?.ticketId === 'TCK-1042';
    return {
      summary: text.includes('printer') ? 'Printer hardware issue reported. Device may require physical inspection or reset.' : 'Hardware issue reported. Device requires inspection.',
      category: 'Hardware',
      priority: 'Low',
      impact: text.includes('3rd') || text.includes('floor') ? 'Shared office printer unavailable — multiple users affected.' : 'Single device unavailable.',
      affectedUserOrDevice: text.includes('printer') ? 'Shared printer' : 'User device',
      confidence: 'Medium',
      explanations: {
        summary: 'Hardware device issue detected from description.',
        category: 'Hardware keyword matched. Printer/physical device pattern.',
        priority: 'Low: device failure typically affects one user or one device. No data loss risk.',
        impact: 'Shared printer affects multiple users; individual device affects one.',
      },
      missingFields: ['Specific device name or location', 'Error shown on device'],
      clarificationQuestions: [
        cq('hw-1', 'What is the printer name or model?'),
        cq('hw-2', 'What error or indicator light is showing?'),
      ],
      duplicateWarning,
      flags: ([duplicateWarning ? 'Possible Duplicate' : 'Ready for Triage'] as Flag[]).filter(Boolean) as Flag[],
      completenessBefore,
      completenessAfter: 65,
      slaRisk: 'Low',
      suggestedNextAction: isPrinterDuplicate ? 'Possible duplicate of TCK-1042. Confirm with requester before creating new ticket.' : 'Route to endpoint support for on-site inspection.',
    };
  }

  // ── VAGUE: everything broken ─────────────────────────────────────────────
  if (text.includes('everything') || text.includes('broken') || text.includes('nothing works') || text.includes('help now')) {
    return {
      summary: 'Requester reports a broad or urgent issue but has not specified the affected system, device, or symptom. Needs triage.',
      category: 'Needs Review',
      priority: 'Medium',
      impact: 'Unknown — could affect one user or multiple systems.',
      affectedUserOrDevice: 'Unknown',
      confidence: 'Low',
      explanations: {
        summary: 'Description is too vague to generate a specific summary. Broad terms like "everything is broken" require follow-up.',
        category: 'No specific system or symptom detected. Defaulting to Needs Review.',
        priority: 'Medium: urgency language used, but without scope data, cannot confirm Critical.',
        impact: 'Cannot determine impact without knowing which system or how many users.',
      },
      missingFields: ['Affected system (email, internet, device, software, access)', 'Whether one or multiple users', 'Specific symptom or error', 'When it started'],
      clarificationQuestions: [
        cq('vg-1', 'Which area is affected — email, internet, a specific application, a device, or something else?'),
        cq('vg-2', 'Is this affecting only you, or are other people affected too?'),
        cq('vg-3', 'What were you trying to do when the problem started?'),
        cq('vg-4', 'Is there any error message you can share?'),
        cq('vg-5', 'When did this start?'),
      ],
      duplicateWarning,
      flags: ['Low Confidence', 'Missing Info', 'Needs Review'],
      completenessBefore,
      completenessAfter: 30,
      slaRisk: 'Medium',
      suggestedNextAction: 'Do not route until clarification questions are answered. Dispatcher must review.',
    };
  }

  // ── VAGUE: just "doesn't work" ───────────────────────────────────────────
  if (text.split(' ').length < 8 || text.includes("doesn't work") || text.includes('not working') || text.includes('broken') || text.includes("computer doesn")) {
    return {
      summary: 'Requester reports a device or system is not working. Insufficient detail to categorize or route.',
      category: 'Needs Review',
      priority: 'Low',
      impact: 'Single user affected. Scope and severity unknown.',
      affectedUserOrDevice: 'Unknown device',
      confidence: 'Low',
      explanations: {
        summary: 'Description lacks specific symptom, error, or affected system.',
        category: 'Cannot determine category from vague input.',
        priority: 'Low by default when symptom is unknown.',
        impact: 'Assumed single user until clarified.',
      },
      missingFields: ['Specific symptom', 'Device name or type', 'Error message', 'Impact scope'],
      clarificationQuestions: [
        cq('vg2-1', 'What specific device or system is not working?'),
        cq('vg2-2', 'What exactly happens when you try to use it?'),
        cq('vg2-3', 'Is there an error message? If so, what does it say?'),
        cq('vg2-4', 'When did this issue start?'),
      ],
      duplicateWarning,
      flags: ['Low Confidence', 'Missing Info', 'Needs Review'],
      completenessBefore,
      completenessAfter: 25,
      slaRisk: 'Low',
      suggestedNextAction: 'Collect clarification before routing. Cannot triage without symptom and device information.',
    };
  }

  // ── SOFTWARE ─────────────────────────────────────────────────────────────
  if (text.includes('software') || text.includes('application') || text.includes('app') || text.includes('install') || text.includes('crash') || text.includes('update')) {
    return {
      summary: 'Software or application issue reported. User may need installation support or troubleshooting.',
      category: 'Software',
      priority: 'Medium',
      impact: 'Single user or team unable to use a specific application.',
      affectedUserOrDevice: "User's workstation",
      confidence: 'Medium',
      explanations: {
        summary: 'Software-related keywords detected.',
        category: 'Software/application pattern matched.',
        priority: 'Medium: affects productivity but typically no data loss risk.',
        impact: 'Likely single user unless shared application.',
      },
      missingFields: ['Application name', 'Error message', 'OS version'],
      clarificationQuestions: [
        cq('sw-1', 'Which application is having issues?'),
        cq('sw-2', 'What error message appears, if any?'),
      ],
      duplicateWarning,
      flags: ['Missing Info', 'Needs Review'],
      completenessBefore,
      completenessAfter: 60,
      slaRisk: 'Low',
      suggestedNextAction: 'Collect application name and error before routing to software support.',
    };
  }

  // ── DEFAULT ──────────────────────────────────────────────────────────────
  return {
    summary: 'Support request received. Category and priority could not be determined from the description provided.',
    category: 'Needs Review',
    priority: 'Low',
    impact: 'Unknown',
    affectedUserOrDevice: 'Unknown',
    confidence: 'Low',
    explanations: {
      summary: 'No recognizable pattern in the description. Manual review required.',
      category: 'No keyword match found.',
      priority: 'Default Low when category cannot be determined.',
      impact: 'Cannot assess without knowing the affected system.',
    },
    missingFields: ['Issue description', 'Affected system', 'Impact scope'],
    clarificationQuestions: [
      cq('def-1', 'Can you describe what is not working in more detail?'),
      cq('def-2', 'Which system, device, or application is affected?'),
      cq('def-3', 'How is this affecting your work?'),
    ],
    duplicateWarning,
    flags: ['Low Confidence', 'Missing Info', 'Needs Review'],
    completenessBefore,
    completenessAfter: 30,
    slaRisk: 'Low',
    suggestedNextAction: 'Request more information before routing.',
  };
}
