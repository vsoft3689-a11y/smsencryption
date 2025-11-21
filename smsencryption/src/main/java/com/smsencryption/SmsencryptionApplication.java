package com.smsencryption;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class SmsencryptionApplication {

	public static void main(String[] args) {
		SpringApplication.run(SmsencryptionApplication.class, args);
	}

}
