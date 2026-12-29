import { useState } from 'react';
import { useAppCtx } from '../../app/AppShell';
import { useToast } from '../../core/toast';
import { Modal } from '../../designsystem';
import { Loader2, Check, Download } from 'lucide-react';
import { db } from '../../core/db';

export function ExportScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { activeProfileId } = useAppCtx();
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);
  const [understood, setUnderstood] = useState(false);

  const handleExport = async () => {
    if (!activeProfileId) return;
    setExporting(true);
    try {
      const profile = await db.profiles.get(activeProfileId);
      const [meds, allSchedules, events, records, cards, team, updates, tasks, appointments] = await Promise.all([
        db.medications.where('profileId').equals(activeProfileId).toArray(),
        db.medSchedules.toArray(),
        db.doseEvents.where('profileId').equals(activeProfileId).toArray(),
        db.records.where('profileId').equals(activeProfileId).toArray(),
        db.emergencyCards.where('profileId').equals(activeProfileId).toArray(),
        db.careTeamMembers.where('profileId').equals(activeProfileId).toArray(),
        db.updates.where('profileId').equals(activeProfileId).toArray(),
        db.tasks.where('profileId').equals(activeProfileId).toArray(),
        db.appointments.where('profileId').equals(activeProfileId).toArray(),
      ]);
      const medIds = new Set(meds.map(m => m.id));
      const schedules = allSchedules.filter(s => medIds.has(s.medicationId));
      const data = {
        exportedAt: new Date().toISOString(),
        exportedProfileId: activeProfileId,
        profiles: profile ? [profile] : [],
        medications: meds,
        schedules,
        doseEvents: events,
        records,
        emergencyCards: cards,
        careTeam: team,
        updates,
        tasks,
        appointments,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `carebinder-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setDone(true);
    } catch (e: any) {
      toast(e?.message || 'Export failed', 'error');
    }
    setExporting(false);
  };

  return (
    <Modal open={open} onClose={() => { setDone(false); setUnderstood(false); onClose(); }} title="Export Data">
      <div className="space-y-4">
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-sm text-gray-700">Download the active profile&apos;s CareBinder data as a JSON file. This includes the profile, medications, dose events, records metadata, emergency card, care team, and updates.</p>
          <p className="text-xs text-gray-400 mt-2">Note: Document files (PDFs/images) are not included in the export. Only metadata is exported.</p>
        </div>
        <label className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-xl p-3">
          <input type="checkbox" checked={understood} onChange={e => setUnderstood(e.target.checked)} className="mt-0.5" />
          <span>I understand this JSON file is <strong>not encrypted</strong>. Anyone who opens it can read the health information. Store it securely.</span>
        </label>
        {done ? (
          <div className="flex flex-col items-center py-6">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-3"><Check size={24} className="text-emerald-700" /></div>
            <p className="text-sm font-medium text-gray-800">Export complete!</p>
            <p className="text-xs text-gray-500 mt-1">Your file has been downloaded.</p>
          </div>
        ) : (
          <button onClick={handleExport} disabled={exporting || !activeProfileId || !understood} className="w-full py-3 bg-[#1B6B4A] text-white rounded-xl font-semibold hover:bg-[#175f42] disabled:opacity-50 flex items-center justify-center gap-2 transition-colors">
            {exporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={18} />}
            {exporting ? 'Exporting...' : 'Export as JSON'}
          </button>
        )}
      </div>
    </Modal>
  );
}
