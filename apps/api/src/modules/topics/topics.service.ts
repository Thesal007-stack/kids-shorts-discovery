import { Topic } from '@kid-shorts/db';
import type { PaginatedResponse, TopicDto } from '@kid-shorts/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ListTopicsQueryDto } from './dto/list-topics-query.dto';
import { toTopicDto } from './topic.mapper';

@Injectable()
export class TopicsService {
  constructor(
    @InjectRepository(Topic)
    private readonly topicsRepo: Repository<Topic>,
  ) {}

  async list(query: ListTopicsQueryDto): Promise<PaginatedResponse<TopicDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sort = query.sort ?? 'score';
    const order = (query.order ?? 'desc').toUpperCase() as 'ASC' | 'DESC';
    const includeIgnored = query.include_ignored === true;

    const qb = this.topicsRepo.createQueryBuilder('topic');

    if (!includeIgnored) {
      qb.andWhere('topic.ignored_at IS NULL');
    }
    if (query.region) {
      qb.andWhere('topic.region = :region', { region: query.region.toUpperCase() });
    }
    if (query.language) {
      qb.andWhere('topic.language = :language', { language: query.language });
    }
    if (query.category) {
      qb.andWhere('topic.category = :category', { category: query.category });
    }
    if (query.from) {
      qb.andWhere('topic.discovered_at >= :from', { from: new Date(query.from) });
    }
    if (query.to) {
      qb.andWhere('topic.discovered_at <= :to', { to: new Date(query.to) });
    }
    if (query.q?.trim()) {
      qb.andWhere('topic.title ILIKE :q', { q: `%${query.q.trim()}%` });
    }

    const sortColumn = sort === 'discovered_at' ? 'topic.discovered_at' : 'topic.score';
    qb.orderBy(sortColumn, order, 'NULLS LAST');
    qb.addOrderBy('topic.discovered_at', 'DESC');

    const total = await qb.getCount();
    const rows = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data: rows.map(toTopicDto),
      meta: { page, limit, total },
    };
  }

  async ignoreTopic(id: string, reason?: string): Promise<TopicDto> {
    const topic = await this.topicsRepo.findOne({ where: { id } });
    if (!topic) {
      throw new NotFoundException('Topic not found');
    }
    if (topic.ignoredAt) {
      return toTopicDto(topic);
    }
    topic.ignoredAt = new Date();
    if (reason?.trim()) {
      const metrics = { ...(topic.metrics ?? {}), ignoreReason: reason.trim() };
      topic.metrics = metrics;
    }
    const saved = await this.topicsRepo.save(topic);
    return toTopicDto(saved);
  }
}
