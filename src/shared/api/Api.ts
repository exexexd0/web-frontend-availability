/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export enum DsConfigType {
  ConfigTypeSingle = "Single Node",
  ConfigTypeClustering = "Clustering",
  ConfigTypeReplication = "Replication",
}

export interface DsComponentDetailSerializer {
  angle_x?: number;
  angle_y?: number;
  config_type?: DsConfigType;
  created_at?: string;
  description?: string;
  formed_at?: string;
  id?: number;
  image_url?: string;
  likes_count?: number;
  model_url?: string;
  name?: string;
  system_impact?: number;
  uptime_percent?: number;
  video_url?: string;
}

export interface DsComponentFeedSerializer {
  angle_x?: number;
  angle_y?: number;
  config_type?: DsConfigType;
  created_at?: string;
  description?: string;
  formed_at?: string;
  id?: number;
  image_url?: string;
  is_liked?: number;
  likes_count?: number;
  model_url?: string;
  name?: string;
  system_impact?: number;
  uptime_percent?: number;
  video_url?: string;
}

export interface DsComponentListSerializer {
  config_type?: DsConfigType;
  description?: string;
  id?: number;
  image_url?: string;
  is_owner?: number;
  likes_count?: number;
  name?: string;
  system_impact?: number;
  uptime_percent?: number;
  video_url?: string;
}

export interface DsUser {
  id?: number;
  is_moderator?: boolean;
  login?: string;
}

export interface HandlerComponentDetailResponse {
  data?: DsComponentDetailSerializer;
}

export interface HandlerComponentFeedResponse {
  data?: DsComponentFeedSerializer;
}

export interface HandlerComponentListResponse {
  data?: DsComponentListSerializer[];
  limit?: number;
  page?: number;
  query_ms?: number;
  total?: number;
}

export interface HandlerCredentialsRequest {
  login?: string;
  password?: string;
}

export interface HandlerDeleteData {
  id?: number;
}

export interface HandlerDeleteResponse {
  data?: HandlerDeleteData;
}

export interface HandlerErrorResponse {
  message?: string;
}

export interface HandlerLikeData {
  component_id?: number;
  value?: number;
}

export interface HandlerLikeRequest {
  value?: number;
}

export interface HandlerLikeResponse {
  data?: HandlerLikeData;
}

export interface HandlerLoginData {
  access_token?: string;
  expires_in?: number;
  token_type?: string;
}

export interface HandlerLoginResponse {
  data?: HandlerLoginData;
}

export interface HandlerMessageResponse {
  message?: string;
}

export interface HandlerPublishRequest {
  system_impact?: number;
  uptime_percent?: number;
}

export interface HandlerRotationResult {
  angle_x?: number;
  angle_y?: number;
  token?: string;
}

export interface HandlerSessionFeedResponse {
  batch?: number;
  batch_size?: number;
  data?: DsComponentFeedSerializer;
  expires_in_seconds?: number;
  position?: number;
}

export interface HandlerUserResponse {
  data?: DsUser;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "http://localhost:8081",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Оценка отказоустойчивости системы
 * @version 1.0
 * @license AS IS (NO WARRANTY)
 * @baseUrl http://localhost:8081
 * @contact API Support
 *
 * Веб-сервис компонентов отказоустойчивой системы. Чтение списка и ленты доступно без токена. Методы создателя требуют заголовок Authorization: Bearer {access_token}.
 */
export class Api<SecurityDataType extends unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  api = {
    /**
     * @description Доступен без авторизации. uptime_percent — необязательный фильтр минимальной доступности от 0 до 100. is_owner равен 1, если создатель совпадает с пользователем из JWT, иначе 0.
     *
     * @tags Услуги
     * @name ComponentsList
     * @summary Список опубликованных услуг
     * @request GET:/api/components
     */
    componentsList: (
      query?: {
        /** Минимальная расчётная доступность */
        uptime_percent?: number;
        /** Номер страницы */
        page?: number;
        /** Количество записей (1–100) */
        limit?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerComponentListResponse, HandlerErrorResponse>({
        path: `/api/components`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Только для авторизованного создателя. Создаёт черновик и подставляет creator_id из JWT, а не из запроса. Файлы image и video необязательны. Второй черновик того же пользователя — 400.
     *
     * @tags Услуги
     * @name ComponentsCreate
     * @summary Добавление услуги
     * @request POST:/api/components
     * @secure
     */
    componentsCreate: (
      data: {
        /** Название */
        name: string;
        /** Описание */
        description: string;
        /** Тип конфигурации */
        config_type: "Single Node" | "Clustering" | "Replication";
        /**
         * Изображение
         * @format binary
         */
        image?: File;
        /**
         * Видео
         * @format binary
         */
        video?: File;
        /**
         * 3D-модель glTF 2.0 (.glb)
         * @format binary
         */
        model?: File;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerComponentDetailResponse, HandlerErrorResponse>({
        path: `/api/components`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description Только для авторизованного создателя. Идентификатора в пути нет, черновик не больше одного.
     *
     * @tags Услуги
     * @name ComponentsDraftList
     * @summary Черновик текущего пользователя
     * @request GET:/api/components/draft
     * @secure
     */
    componentsDraftList: (params: RequestParams = {}) =>
      this.http.request<HandlerComponentDetailResponse, HandlerErrorResponse>({
        path: `/api/components/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Доступна без авторизации. Возвращает первую опубликованную услугу. is_liked равен 1, если пользователь из JWT лайкнул услугу, иначе 0.
     *
     * @tags Услуги
     * @name ComponentsFeedList
     * @summary Первая услуга ленты
     * @request GET:/api/components/feed
     */
    componentsFeedList: (
      query?: {
        /** Запустить отложенный поворот 3D-модели */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerComponentFeedResponse, HandlerErrorResponse>({
        path: `/api/components/feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Доступна без авторизации. Без next возвращает опубликованную услугу с этим id. При next=true возвращает следующую опубликованную, после последней — снова первую.
     *
     * @tags Услуги
     * @name ComponentsFeedDetail
     * @summary Услуга ленты по идентификатору
     * @request GET:/api/components/feed/{id}
     */
    componentsFeedDetail: (
      id: number,
      query?: {
        /** Следующий опубликованный компонент и запуск его поворота */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerComponentFeedResponse, HandlerErrorResponse>({
        path: `/api/components/feed/${id}`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Только для авторизованного создателя. Переводит свой черновик в published и записывает uptime_percent, system_impact и formed_at.
     *
     * @tags Услуги
     * @name ComponentsUpdate
     * @summary Публикация услуги
     * @request PUT:/api/components/{id}
     * @secure
     */
    componentsUpdate: (
      id: number,
      body: HandlerPublishRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerComponentDetailResponse, HandlerErrorResponse>({
        path: `/api/components/${id}`,
        method: "PUT",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Только для авторизованного создателя. Мягкое удаление своей услуги: статус становится deleted.
     *
     * @tags Услуги
     * @name ComponentsDelete
     * @summary Удаление услуги
     * @request DELETE:/api/components/{id}
     * @secure
     */
    componentsDelete: (id: number, params: RequestParams = {}) =>
      this.http.request<HandlerDeleteResponse, HandlerErrorResponse>({
        path: `/api/components/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Только для авторизованного пользователя. value=1 ставит лайк текущего пользователя, value=0 снимает. Повтор идемпотентен.
     *
     * @tags Услуги
     * @name ComponentsLikeCreate
     * @summary Лайк услуги
     * @request POST:/api/components/{id}/like
     * @secure
     */
    componentsLikeCreate: (
      id: number,
      body: HandlerLikeRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerLikeResponse, HandlerErrorResponse>({
        path: `/api/components/${id}/like`,
        method: "POST",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Услуги
     * @name ComponentsRotationUpdate
     * @summary Записать углы модели компонента
     * @request PUT:/api/components/{id}/rotation
     */
    componentsRotationUpdate: (
      id: number,
      result: HandlerRotationResult,
      params: RequestParams = {},
    ) =>
      this.http.request<void, HandlerErrorResponse>({
        path: `/api/components/${id}/rotation`,
        method: "PUT",
        body: result,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Услуги
     * @name SessionFeedList
     * @summary Случайная лента сессии в Redis
     * @request GET:/api/session-feed
     */
    sessionFeedList: (
      query?: {
        /** Порядковый номер карточки */
        position?: number;
        /** Запустить отложенный поворот 3D-модели */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerSessionFeedResponse, HandlerErrorResponse>({
        path: `/api/session-feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Создаёт пользователя. Поле is_moderator с клиента не принимается и всегда false. Пароль сохраняется как bcrypt-хеш и в ответ не входит.
     *
     * @tags Пользователи
     * @name UsersCreate
     * @summary Регистрация пользователя
     * @request POST:/api/users
     */
    usersCreate: (
      body: HandlerCredentialsRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerUserResponse, HandlerErrorResponse>({
        path: `/api/users`,
        method: "POST",
        body: body,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Проверяет логин и пароль и возвращает JWT. Дальше токен передаётся в заголовке Authorization: Bearer {access_token}.
     *
     * @tags Пользователи
     * @name UsersLoginCreate
     * @summary Аутентификация
     * @request POST:/api/users/login
     */
    usersLoginCreate: (
      body: HandlerCredentialsRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<HandlerLoginResponse, HandlerErrorResponse>({
        path: `/api/users/login`,
        method: "POST",
        body: body,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Помещает текущий JWT в чёрный список Redis до истечения срока токена. Повторное использование этого токена даёт 403.
     *
     * @tags Пользователи
     * @name UsersLogoutCreate
     * @summary Деавторизация
     * @request POST:/api/users/logout
     * @secure
     */
    usersLogoutCreate: (params: RequestParams = {}) =>
      this.http.request<HandlerMessageResponse, HandlerErrorResponse>({
        path: `/api/users/logout`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),
  };
}
