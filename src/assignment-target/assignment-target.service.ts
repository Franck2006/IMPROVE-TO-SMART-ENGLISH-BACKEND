import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
@Injectable() export class AssignmentTargetService {
  constructor(private readonly prisma:PrismaService){}
  async list(assignmentId:string,{page=1,limit=10}:PaginationDto){const where={assignmentId};const [data,total]=await Promise.all([this.prisma.assignmentTarget.findMany({where,include:{student:{include:{user:true}},submission:true},skip:(page-1)*limit,take:limit,orderBy:{assignedAt:'desc'}}),this.prisma.assignmentTarget.count({where})]);return {data,meta:{total,page,limit,totalPages:Math.ceil(total/limit)}};}
  async assign(assignmentId:string,studentId:string){const a=await this.prisma.assignment.findUnique({where:{id:assignmentId}});if(!a)throw new NotFoundException('Assignment not found');const s=await this.prisma.studentProfile.findUnique({where:{id:studentId}});if(!s)throw new NotFoundException('Student not found');return this.prisma.assignmentTarget.upsert({where:{assignmentId_studentId:{assignmentId,studentId}},create:{assignmentId,studentId},update:{}});}
  async remove(assignmentId:string,studentId:string){const where={assignmentId_studentId:{assignmentId,studentId}};if(!await this.prisma.assignmentTarget.findUnique({where}))throw new NotFoundException('Assignment target not found');return this.prisma.assignmentTarget.delete({where});}
}
