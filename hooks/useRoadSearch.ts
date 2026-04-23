'use client';

import { useMemo, useState } from 'react';
import roadsData from '../data/roads.json';

type RoadRecord = Record<string, unknown> & {
  id?: string;
  roadId?: string;
  name?: string;
  roadName?: string;
  district?: string;
  state?: string;
  type?: string;
  roadType?: string;
  location?: string;
  village?: string;
};

type UseRoadSearchOptions = {
  initialTerm?: string;
  source?: RoadRecord[];
};

function normalizeRoad(record: RoadRecord, index: number) {
  const id = String(record.id ?? record.roadId ?? `road-${index}`);
  const name = String(record.name ?? record.roadName ?? `Road ${index + 1}`);
  const district = String(record.district ?? '');
  const state = String(record.state ?? '');
  const type = String(record.type ?? record.roadType ?? '');
  const location = String(record.location ?? record.village ?? '');
  const searchable = [id, name, district, state, type, location].join(' ').toLowerCase();

  return { ...record, id, name, district, state, type, location, searchable };
}

export default function useRoadSearch(options: UseRoadSearchOptions = {}) {
  const [searchTerm, setSearchTerm] = useState(options.initialTerm ?? '');
  const source = options.source ?? (roadsData as RoadRecord[]);

  const roads = useMemo(() => source.map((road, index) => normalizeRoad(road, index)), [source]);

  const filteredRoads = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return roads.slice(0, 12);
    return roads
      .filter((road) => road.searchable.includes(query))
      .slice(0, 12);
  }, [roads, searchTerm]);

  return {
    searchTerm,
    setSearchTerm,
    filteredRoads,
    roads,
  };
}