import { ContainerJava } from ".."

export type Env = {
  SPRING_BOOT_ENDPOINT: string
  MY_CONTAINER: DurableObjectNamespace<ContainerJava>
}
