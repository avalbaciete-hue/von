import { Injectable, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

@Injectable()
export class PositionsService implements OnModuleInit {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async onModuleInit() {
    await this.pool().execute(`
      CREATE TABLE IF NOT EXISTS positions (
        position_id INT AUTO_INCREMENT PRIMARY KEY,
        position_code VARCHAR(100) NOT NULL,
        position_name VARCHAR(255) NOT NULL,
        id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async create(body: any) {
    const position_code = body.position_code ?? body.positionCode ?? null;
    const position_name = body.position_name ?? body.positionName ?? body.name ?? null;
    const id = body.id ?? body.user_id ?? null;

    const [result] = await this.pool().execute<ResultSetHeader>(
      'INSERT INTO positions (position_code, position_name, id) VALUES (?, ?, ?)',
      [position_code, position_name, id],
    );

    return this.findById(result.insertId);
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM positions ORDER BY position_id DESC',
    );
    return rows;
  }

  async findById(positionId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM positions WHERE position_id = ?',
      [positionId],
    );
    return rows[0];
  }

  async update(positionId: number, body: any) {
    const position_code = body.position_code ?? body.positionCode ?? null;
    const position_name = body.position_name ?? body.positionName ?? body.name ?? null;

    await this.pool().execute(
      `UPDATE positions SET
        position_code = COALESCE(?, position_code),
        position_name = COALESCE(?, position_name)
      WHERE position_id = ?`,
      [position_code, position_name, positionId],
    );

    return this.findById(positionId);
  }

  async remove(positionId: number) {
    const [res] = await this.pool().execute<ResultSetHeader>(
      'DELETE FROM positions WHERE position_id = ?',
      [positionId],
    );
    return { deleted: res.affectedRows > 0 };
  }
}