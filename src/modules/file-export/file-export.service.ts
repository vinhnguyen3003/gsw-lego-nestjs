import * as fs from 'fs';
import {
  AuditService,
  ErrorLog,
  ExcelService,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';
import * as path from 'path';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  APP_ACTION,
  FILE_EXPORT_TYPE,
  INJECTION_TOKEN,
} from '@shared/constants';
import { ExportResult } from '@shared/types';
import {
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

@Injectable()
export class FileExportService {
  protected logger = new Logger(FileExportService.name);

  constructor(
    @Inject(INJECTION_TOKEN.EXCEL_SERVICE)
    protected excelService: ExcelService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {}

  protected get templateDirectory(): string {
    return path.resolve(__dirname, '../../../templates');
  }

  public async exportExcel(
    fileName: string,
    sheetName: string,
    data: any[],
    mapper: (row: any) => any[],
  ): Promise<OperationResult<ExportResult>> {
    try {
      const fileExtension = '.xlsx';
      const normalizedFileName = fileName.endsWith(`${fileExtension}`)
        ? fileName
        : `${fileName}${fileExtension}`;

      const excelPath = path.join(this.templateDirectory, normalizedFileName);

      this.logger.log(
        `Export Excel start: file=${excelPath}, sheet=${sheetName}, rows=${data.length}`,
      );

      if (!fs.existsSync(excelPath)) {
        this.logger.error(`Template file not found: ${excelPath}`);
        return generateNotFoundResult(`Template file not found: ${excelPath}`);
      }

      const excelFileBuffer = fs.readFileSync(excelPath);
      const excelFile = await this.excelService.loadFromBuffer(
        excelFileBuffer as any,
      );

      const sheet = excelFile.getWorkSheet(sheetName);
      if (!sheet) {
        this.logger.error(`Sheet not found in template: ${sheetName}`);
        return generateNotFoundResult(
          `Sheet not found in template: ${sheetName}`,
        );
      }

      data.forEach((item, index) => {
        sheet.writeRow(index + 2, 1, mapper(item));
      });

      const arrayBuffer = await this.excelService.writeToBuffer();
      this.logger.log(
        `Export Excel done: file=${fileName}, sheet=${sheetName}, rows=${data.length}`,
      );

      return {
        success: true,
        data: {
          buffer: Buffer.from(arrayBuffer),
          fileName: `${sheetName.toLowerCase()}_${Date.now()}${fileExtension}`,
          mimeType:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          type: FILE_EXPORT_TYPE.EXCEL,
        },
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          payload: data,
          action: APP_ACTION.EXPORT_EXCEL,
        }),
      );

      return generateInternalServerResult(error.message);
    }
  }
}
