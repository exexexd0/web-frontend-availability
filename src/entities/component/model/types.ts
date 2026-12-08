export type ConfigType="Single Node"|"Clustering"|"Replication";export interface Component{id:number;name:string;description:string;image_url:string;video_url:string;config_type:ConfigType;uptime_percent:number|null;system_impact:number|null;likes_count:number;is_owner?:number;is_liked?:number;created_at?:string};export interface ComponentFilters{query:string;configType:ConfigType|"all";minUptime:number;sort:"newest"|"uptime"|"name"}
export interface Component {
  model_url?: string;
  angle_x?: number;
  angle_y?: number;
}
