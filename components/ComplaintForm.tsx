'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AlertTriangle, Car, Copy, LocateFixed, Mic, PenSquare, Route, ShieldAlert, TriangleAlert, Upload, Wrench } from 'lucide-react';
import useRoadSearch from '../hooks/useRoadSearch';
import useGeolocation from '../hooks/useGeolocation';
import routeComplaint from '../utils/routeComplaint';
import useAppStore from '../store/useAppStore';

type ComplaintSeverity = 1 | 2 | 3 | 4 | 5;

type ComplaintPayload = {
  complaintId: string;
  roadId: string;
  roadName: string;
  roadType: string;
  location: string;
  manualLocation: string;
  issueType: string;
  severity: ComplaintSeverity;
  description: string;
  routeAuthority: string;
  createdAt: string;
};

export type ComplaintFormProps = {
  onSuccess?: (payload: ComplaintPayload) => void;
  onComplaintCreated?: (complaintId: string) => void;
  className?: string;
};

type IssueOption = {
  value: string;
  label: string;
  icon: ReactNode;
};

const issueOptions: IssueOption[] = [
  { value: 'pothole', label: 'Pothole', icon: <TriangleAlert className="h-4 w-4" /> },
  { value: 'drainage', label: 'Drainage', icon: <Route className="h-4 w-4" /> },
  { value: 'signage', label: 'Signage Missing', icon: <ShieldAlert className="h-4 w-4" /> },
  { value: 'shoulder_damage', label: 'Shoulder Damage', icon: <Wrench className="h-4 w-4" /> },
  { value: 'accident_risk', label: 'Accident Risk', icon: <Car className="h-4 w-4" /> },
  { value: 'other', label: 'Other', icon: <AlertTriangle className="h-4 w-4" /> },
];

const roadTypes = ['NH', 'SH', 'MDR', 'Village'];

function createComplaintId() {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `RW-2024-${random}`;
}

function isSelectedRoad(road: Record<string, unknown>, id: string) {
  return String(road.id ?? road.roadId ?? '') === id;
}

function fieldErrorClass(hasError: boolean) {
  return hasError ? 'border-rose-400/50 ring-1 ring-rose-400/30' : 'border-white/10';
}

export default function ComplaintForm({ onSuccess, onComplaintCreated, className }: ComplaintFormProps) {
  const store = useAppStore();
  const { searchTerm, setSearchTerm, filteredRoads, roads } = useRoadSearch();
  const { location, loading: locating, requestLocation } = useGeolocation();

  const [step, setStep] = useState(0);
  const [selectedRoadId, setSelectedRoadId] = useState('');
  const [manualLocation, setManualLocation] = useState('');
  const [roadType, setRoadType] = useState('NH');
  const [issueType, setIssueType] = useState('pothole');
  const [severity, setSeverity] = useState<ComplaintSeverity>(3);
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<ComplaintPayload | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedRoad = useMemo(() => {
    return roads.find((road) => isSelectedRoad(road, selectedRoadId)) || null;
  }, [roads, selectedRoadId]);

  useEffect(() => {
    if (!files.length) {
      setFilePreviews([]);
      return;
    }

    const urls = files.map((file) => URL.createObjectURL(file));
    setFilePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  useEffect(() => {
    if (selectedRoad) {
      store.setSelectedRoadId(selectedRoad.id);
      store.setSearchQuery(selectedRoad.name);
    }
  }, [selectedRoad, store]);

  const progress = ((step + 1) / 3) * 100;

  const validateStep = (currentStep: number) => {
    const nextErrors: Record<string, string> = {};

    if (currentStep === 0) {
      if (!selectedRoadId) nextErrors.road = 'Please choose a road from the suggestions.';
      if (!manualLocation.trim()) nextErrors.location = 'Location is required.';
      if (!roadType) nextErrors.roadType = 'Please select a road type.';
    }

    if (currentStep === 1) {
      if (!issueType) nextErrors.issueType = 'Please pick an issue type.';
      if (!description.trim()) nextErrors.description = 'Describe the issue for faster routing.';
      if (description.trim().length < 20) nextErrors.description = 'Add at least 20 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) setStep((current) => Math.min(current + 1, 2));
  };

  const goBack = () => setStep((current) => Math.max(current - 1, 0));

  const handleSubmit = () => {
    if (!validateStep(1)) {
      setStep(1);
      return;
    }

    const road = selectedRoad || roads[0];
    const complaintId = createComplaintId();
    const payload: ComplaintPayload = {
      complaintId,
      roadId: String(road?.id ?? selectedRoadId),
      roadName: String(road?.name ?? 'Selected Road'),
      roadType,
      location: String(road?.location ?? road?.district ?? 'Location not specified'),
      manualLocation: manualLocation.trim() || (location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : ''),
      issueType,
      severity,
      description,
      routeAuthority: routeComplaint(roadType),
      createdAt: new Date().toISOString(),
    };

    setSubmitted(payload);
    onComplaintCreated?.(complaintId);
    store.setSelectedComplaintId(complaintId);
    onSuccess?.(payload);
    setStep(2);
  };

  if (submitted) {
    return (
      <section className={['rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl', className].filter(Boolean).join(' ')}>
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <div className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
              Complaint submitted
            </div>
            <h3 className="text-2xl font-semibold text-white">Complaint received successfully</h3>
            <p className="max-w-2xl text-sm text-slate-300">
              Your report has been routed to {submitted.routeAuthority}. Track the progress below using your complaint ID.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (typeof navigator !== 'undefined') navigator.clipboard?.writeText(submitted.complaintId);
            }}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Copy className="h-4 w-4" />
            Copy ID
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Complaint ID</p>
            <p className="mt-2 text-lg font-semibold text-white">{submitted.complaintId}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Routing authority</p>
            <p className="mt-2 text-lg font-semibold text-white">{submitted.routeAuthority}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Severity</p>
            <p className="mt-2 text-lg font-semibold text-white">{severity}/5</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-white">Tracking timeline</h4>
            <span className="text-xs text-slate-400">Live updates will appear here</span>
          </div>
          <div className="mt-4 space-y-4">
            {['Complaint filed', 'Auto-routed', 'Field review', 'Resolution in progress'].map((item, index) => (
              <div key={item} className="flex items-start gap-3">
                <div className={['mt-1 h-3 w-3 rounded-full', index === 0 ? 'bg-emerald-400' : 'bg-slate-500'].join(' ')} />
                <div>
                  <p className="text-sm font-medium text-white">{item}</p>
                  <p className="text-xs text-slate-400">{index === 0 ? 'Just now' : 'Pending assignment'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={['rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl', className].filter(Boolean).join(' ')}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">Complaint filing flow</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">Report a road issue in three steps</h3>
          <p className="mt-2 text-sm text-slate-300">We auto-route your complaint to the right authority based on road type.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.2em] text-slate-400">
            <span>Step {step + 1} of 3</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="mt-3 flex h-2 w-64 gap-1 overflow-hidden rounded-full bg-white/10">
            {Array.from({ length: 10 }).map((_, index) => {
              const active = index < Math.max(1, Math.round((progress / 100) * 10));
              return (
                <span
                  key={index}
                  className={[
                    'flex-1 rounded-full transition',
                    active ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400' : 'bg-white/10',
                  ].join(' ')}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {['Location & road', 'Issue details', 'Review & submit'].map((label, index) => (
          <div
            key={label}
            className={[
              'rounded-2xl border px-4 py-3 text-sm transition',
              index === step ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100' : 'border-white/10 bg-white/5 text-slate-300',
            ].join(' ')}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{label}</span>
              <span>{index + 1}</span>
            </div>
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-white">Manual location</label>
                <button
                  type="button"
                  onClick={async () => {
                    const coords = await requestLocation();
                    if (coords) setManualLocation(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  {locating ? 'Locating...' : 'Use GPS'}
                </button>
              </div>
              <input
                value={manualLocation}
                onChange={(event) => setManualLocation(event.target.value)}
                placeholder="Village, district or landmark"
                className={['mt-2 w-full rounded-2xl border bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20', fieldErrorClass(Boolean(errors.location))].join(' ')}
              />
              {location ? <p className="mt-2 text-xs text-emerald-300">GPS captured successfully.</p> : null}
              {errors.location && <p className="mt-2 text-xs text-rose-300">{errors.location}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-white">Road search</label>
                <button type="button" onClick={() => setSearchTerm('')} className="text-xs text-cyan-300 hover:text-cyan-200">
                  Clear
                </button>
              </div>
              <input
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setSelectedRoadId('');
                }}
                placeholder="Search road name or district"
                className={['mt-2 w-full rounded-2xl border bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20', fieldErrorClass(Boolean(errors.road))].join(' ')}
              />
              {errors.road && <p className="mt-2 text-xs text-rose-300">{errors.road}</p>}
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                {filteredRoads.map((road) => {
                  const active = selectedRoadId === road.id;
                  return (
                    <button
                      type="button"
                      key={road.id}
                      onClick={() => {
                        setSelectedRoadId(road.id);
                        setSearchTerm(road.name);
                        store.setSelectedRoadId(road.id);
                        store.setSearchQuery(road.name);
                      }}
                      className={[
                        'flex w-full items-start justify-between rounded-2xl border px-4 py-3 text-left transition',
                        active ? 'border-cyan-400/40 bg-cyan-400/10' : 'border-white/10 bg-white/5 hover:bg-white/10',
                      ].join(' ')}
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{road.name}</p>
                        <p className="text-xs text-slate-400">
                          {road.district || 'Unknown district'} · {road.state || 'Unknown state'}
                        </p>
                      </div>
                      <span className="rounded-full border border-white/10 bg-slate-950/60 px-2 py-1 text-[11px] uppercase tracking-[0.2em] text-slate-300">
                        {road.type || 'Road'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <label className="text-sm font-medium text-white">Road type</label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {roadTypes.map((type) => {
                  const active = roadType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setRoadType(type)}
                      className={[
                        'rounded-2xl border px-3 py-3 text-sm font-medium transition',
                        active ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100' : 'border-white/10 bg-slate-950/50 text-slate-300 hover:bg-white/5',
                      ].join(' ')}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
              {errors.roadType && <p className="mt-2 text-xs text-rose-300">{errors.roadType}</p>}
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-cyan-400/10 p-3 text-cyan-200">
                  <Route className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Routing preview</p>
                  <p className="text-xs text-slate-400">Complaint authority determined instantly</p>
                </div>
              </div>
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Authority</p>
                <p className="mt-2 text-lg font-semibold text-white">{routeComplaint(roadType)}</p>
                <p className="mt-1 text-sm text-slate-300">
                  {selectedRoad?.name ? `${selectedRoad.name} will be linked automatically.` : 'Select a road to continue.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <label className="text-sm font-medium text-white">Issue type</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {issueOptions.map((option) => {
                  const active = issueType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setIssueType(option.value)}
                      className={[
                        'flex items-center gap-2 rounded-2xl border px-3 py-3 text-left text-sm transition',
                        active ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100' : 'border-white/10 bg-slate-950/50 text-slate-300 hover:bg-white/5',
                      ].join(' ')}
                    >
                      <span>{option.icon}</span>
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
              {errors.issueType && <p className="mt-2 text-xs text-rose-300">{errors.issueType}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="severity" className="text-sm font-medium text-white">
                  Severity
                </label>
                <span className="text-sm text-slate-300">{severity}/5</span>
              </div>
              <input
                id="severity"
                type="range"
                min={1}
                max={5}
                value={severity}
                onChange={(event) => setSeverity(Number(event.target.value) as ComplaintSeverity)}
                className="mt-3 w-full accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-white">Upload images</label>
                <Upload className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-2 rounded-2xl border border-dashed border-white/10 bg-slate-950/50 px-4 py-3">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
                  className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-400/10 file:px-3 file:py-2 file:text-cyan-100"
                />
              </div>
              {filePreviews.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {filePreviews.map((preview, index) => (
                    <img key={preview} src={preview} alt={`Preview ${index + 1}`} className="h-24 w-full rounded-2xl object-cover" />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="description" className="text-sm font-medium text-white">
                  Description
                </label>
                <span className="text-xs text-slate-400">{description.length} characters</span>
              </div>
              <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={7}
                placeholder="Describe the issue, location details, road hazards, and urgency."
                className={['mt-2 w-full rounded-2xl border bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20', fieldErrorClass(Boolean(errors.description))].join(' ')}
              />
              {errors.description && <p className="mt-2 text-xs text-rose-300">{errors.description}</p>}
            </div>

            <button type="button" className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10">
              <Mic className="h-4 w-4" />
              Voice input coming soon
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <h4 className="text-lg font-semibold text-white">Review your complaint</h4>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                <dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Road</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{selectedRoad?.name ?? 'Selected road'}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                <dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Routing authority</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{routeComplaint(roadType)}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                <dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Issue</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{issueType.replace(/_/g, ' ')}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                <dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Severity</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{severity}/5</dd>
              </div>
            </dl>
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</p>
              <p className="mt-2 text-sm leading-6 text-slate-200">{description}</p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Auto routing</p>
              <p className="mt-2 text-lg font-semibold text-white">{routeComplaint(roadType)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Attachment count</p>
              <p className="mt-2 text-lg font-semibold text-white">{files.length} file(s)</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={goBack} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10">
                Back
              </button>
              <button type="button" onClick={handleSubmit} className="flex-1 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">
                Submit complaint
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Back
        </button>
        {step < 2 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:brightness-110"
          >
            Next
            <PenSquare className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </section>
  );
}