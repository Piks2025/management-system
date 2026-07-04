import { randomUUID } from "crypto";

/**
 * Minimal in-memory repository for the single-tenant deployment.
 * Swap the internals for a real database client later; the CRUD
 * surface (list/get/create/update/remove) is what the routes depend on,
 * so callers won't need to change when the multi-tenant refactor lands.
 */
export class InMemoryStore<T extends { id: string }> {
  private records = new Map<string, T>();

  list(): T[] {
    return Array.from(this.records.values());
  }

  get(id: string): T | undefined {
    return this.records.get(id);
  }

  create(record: Omit<T, "id">): T {
    const id = randomUUID();
    const full = { ...record, id } as T;
    this.records.set(id, full);
    return full;
  }

  update(id: string, patch: Partial<T>): T | undefined {
    const existing = this.records.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...patch, id };
    this.records.set(id, updated);
    return updated;
  }

  remove(id: string): boolean {
    return this.records.delete(id);
  }
}
