import { AuditEvent } from '@kid-shorts/db';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuditEntityRef } from './audit.types';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditEvent)
    private readonly auditEvents: Repository<AuditEvent>,
  ) {}

  async recordAudit(
    actorId: string | null,
    entity: AuditEntityRef,
    action: string,
    payload?: Record<string, unknown> | null,
  ): Promise<AuditEvent> {
    const event = this.auditEvents.create({
      actorId,
      entityType: entity.type,
      entityId: entity.id,
      action,
      payload: payload ?? null,
    });
    return this.auditEvents.save(event);
  }
}
